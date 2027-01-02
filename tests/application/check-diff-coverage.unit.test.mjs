import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateDiffCoverage,
  parseLcovLineHits,
  parseUnifiedDiffChangedLines,
  validateGitRef,
} from "../../.github/scripts/check-diff-coverage.mjs";

describe("validateGitRef", () => {
  it("accepts clean branch names and commit SHAs while rejecting option-like or range refs", () => {
    assert.equal(validateGitRef("main"), "main");
    assert.equal(validateGitRef("HEAD"), "HEAD");
    assert.equal(validateGitRef("a".repeat(40)), "a".repeat(40));
    for (const bad of ["", "   ", "--output=/tmp/x", "-n", "main..HEAD", "a b", "main\nfoo"]) {
      assert.throws(() => validateGitRef(bad), /Invalid/u);
    }
  });
});

describe("parseUnifiedDiffChangedLines", () => {
  it("extracts added and modified line ranges while ignoring deletions", () => {
    const diff = [
      "diff --git a/src/wiki.ts b/src/wiki.ts",
      "--- a/src/wiki.ts",
      "+++ b/src/wiki.ts",
      "@@ -10,2 +10,3 @@",
      "+const a = 1;",
      "+const b = 2;",
      "+const c = 3;",
      "@@ -25,4 +26,0 @@",
      "-deleted",
      "@@ -40 +41 @@",
      "+single line",
      "diff --git a/src/removed.ts b/src/removed.ts",
      "--- a/src/removed.ts",
      "+++ /dev/null",
      "@@ -1,3 +0,0 @@",
    ].join("\n");

    const parsed = parseUnifiedDiffChangedLines(diff);
    assert.deepEqual([...parsed.get("src/wiki.ts")], [10, 11, 12, 41]);
    assert.equal(parsed.has("src/removed.ts"), false);
  });
});

describe("parseLcovLineHits and evaluateDiffCoverage", () => {
  const sampleLcov = [
    "SF:src\\wiki.ts",
    "DA:10,2",
    "DA:11,1",
    "DA:12,0",
    "DA:41,4",
    "LF:4",
    "LH:3",
    "end_of_record",
    "SF:tests/application/wiki.unit.test.mjs",
    "DA:1,1",
    "end_of_record",
  ].join("\n");

  it("rejects malformed, negative, or duplicate LCOV entries", () => {
    assert.throws(() => parseLcovLineHits("SF:src/wiki.ts\nDA:10,\nend_of_record\n"), /Malformed/u);
    assert.throws(
      () => parseLcovLineHits("SF:src/wiki.ts\nDA:10,-1\nend_of_record\n"),
      /Malformed/u,
    );
    assert.throws(() => parseLcovLineHits("SF:src/wiki.ts\nDA:0,1\nend_of_record\n"), /Malformed/u);
    assert.throws(
      () =>
        parseLcovLineHits(
          "SF:src/wiki.ts\nDA:10,1\nend_of_record\nSF:src\\wiki.ts\nDA:11,1\nend_of_record\n",
        ),
      /Duplicate LCOV SF/u,
    );
  });

  it("reports pass when changed executable lines meet threshold and ignores non-executable lines", () => {
    const lcovByFile = parseLcovLineHits(sampleLcov);
    const changedLinesByFile = new Map([
      ["src/wiki.ts", new Set([10, 11, 15, 41])], // line 15 is comment/type-only
      ["tests/application/wiki.unit.test.mjs", new Set([1])],
    ]);
    const report = evaluateDiffCoverage({ changedLinesByFile, lcovByFile, threshold: 90 });
    assert.equal(report.applicable, true);
    assert.equal(report.passed, true);
    assert.equal(report.totalExecutable, 3);
    assert.equal(report.totalHit, 3);
    assert.equal(report.pct, 100);
    assert.deepEqual(report.unmeasuredFiles, []);
  });

  it("fails with uncovered line numbers when below threshold", () => {
    const lcovByFile = parseLcovLineHits(sampleLcov);
    const changedLinesByFile = new Map([["src/wiki.ts", new Set([10, 11, 12, 41])]]);
    const report = evaluateDiffCoverage({ changedLinesByFile, lcovByFile, threshold: 90 });
    assert.equal(report.applicable, true);
    assert.equal(report.passed, false);
    assert.equal(report.totalExecutable, 4);
    assert.equal(report.totalHit, 3);
    assert.deepEqual(report.perFile[0].uncoveredLines, [12]);
  });

  it("fails closed when a changed src/*.ts file is missing from LCOV", () => {
    const lcovByFile = parseLcovLineHits(sampleLcov);
    const changedLinesByFile = new Map([["src/new-feature.ts", new Set([1, 2, 3])]]);
    const report = evaluateDiffCoverage({ changedLinesByFile, lcovByFile, threshold: 90 });
    assert.equal(report.applicable, true);
    assert.equal(report.passed, false);
    assert.deepEqual(report.unmeasuredFiles, ["src/new-feature.ts"]);
  });

  it("discloses src/main.ts changes as bundle-floor-governed rather than silent N/A", () => {
    const lcovByFile = parseLcovLineHits(sampleLcov);
    const changedLinesByFile = new Map([["src/main.ts", new Set([50, 51])]]);
    const report = evaluateDiffCoverage({ changedLinesByFile, lcovByFile, threshold: 90 });
    assert.equal(report.applicable, true);
    assert.equal(report.passed, true);
    assert.deepEqual(report.unmeasuredFiles, []);
    assert.deepEqual(report.bundleDisclosures, [{ file: "src/main.ts", changedLineCount: 2 }]);
  });

  it("marks zero changed executable src lines as NOT_APPLICABLE and passing", () => {
    const lcovByFile = parseLcovLineHits(sampleLcov);
    const changedLinesByFile = new Map([["docs/README.md", new Set([1, 2])]]);
    const report = evaluateDiffCoverage({ changedLinesByFile, lcovByFile, threshold: 90 });
    assert.equal(report.applicable, false);
    assert.equal(report.passed, true);
  });

  it("rejects out-of-range thresholds", () => {
    assert.throws(
      () =>
        evaluateDiffCoverage({
          changedLinesByFile: new Map(),
          lcovByFile: new Map(),
          threshold: 120,
        }),
      /0\.\.100/u,
    );
  });
});
