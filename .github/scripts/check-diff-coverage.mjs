// PR diff-line coverage gate (Node 26 ESM).
// Parses git diff unified=0 against merge-base (local working tree by default, or --head HEAD in CI)
// and coverage/lcov.info to enforce line coverage on changed executable lines in src/.
// Fails closed on unmeasured src/*.ts files and explicitly discloses src/main.ts bundle-floor governance.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_THRESHOLD = 90;
const DEFAULT_INCLUDE_PREFIXES = ["src/"];
const DEFAULT_BUNDLE_GOVERNED_FILES = new Set(["src/main.ts"]);
const SAFE_GIT_REF_RE = /^(?!-)[A-Za-z0-9._/~^@-]+$/u;
const LCOV_DA_RE = /^([1-9]\d*),(\d+)(?:,.*)?$/u;

function parseThreshold(raw) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`DIFF_COVERAGE_THRESHOLD must be a finite number within 0..100, got ${raw}.`);
  }
  return value;
}

export function validateGitRef(ref, label = "git ref") {
  const text = String(ref ?? "").trim();
  if (!text || !SAFE_GIT_REF_RE.test(text) || text.includes("..")) {
    throw new Error(`Invalid ${label}: "${ref}".`);
  }
  return text;
}

export function parseUnifiedDiffChangedLines(diffText) {
  const changed = new Map();
  let currentFile = null;
  for (const rawLine of diffText.split(/\r?\n/u)) {
    if (rawLine.startsWith("+++ b/")) {
      currentFile = rawLine.slice(6).trim().replaceAll("\\", "/");
      continue;
    }
    if (rawLine.startsWith("+++ /dev/null")) {
      currentFile = null;
      continue;
    }
    if (!currentFile || !rawLine.startsWith("@@ ")) continue;
    const match = /\+(\d+)(?:,(\d+))?/u.exec(rawLine);
    if (!match) continue;
    const start = Number(match[1]);
    const count = match[2] === undefined ? 1 : Number(match[2]);
    if (count === 0) continue;
    let lines = changed.get(currentFile);
    if (!lines) {
      lines = new Set();
      changed.set(currentFile, lines);
    }
    for (let line = start; line < start + count; line += 1) {
      lines.add(line);
    }
  }
  return changed;
}

export function parseLcovLineHits(lcovText) {
  const byFile = new Map();
  for (const record of lcovText.split(/^end_of_record\s*$/mu)) {
    let sf = "";
    const hits = new Map();
    for (const line of record.split(/\r?\n/u)) {
      if (line.startsWith("SF:")) {
        sf = line.slice(3).trim().replaceAll("\\", "/");
      } else if (line.startsWith("DA:")) {
        const match = LCOV_DA_RE.exec(line.slice(3).trim());
        if (!match) {
          throw new Error(`Malformed LCOV DA entry for ${sf || "<unknown>"}: "${line}".`);
        }
        const lineNo = Number(match[1]);
        const count = Number(match[2]);
        hits.set(lineNo, (hits.get(lineNo) ?? 0) + count);
      }
    }
    if (!sf) continue;
    if (byFile.has(sf)) {
      throw new Error(`Duplicate LCOV SF record for "${sf}".`);
    }
    byFile.set(sf, hits);
  }
  return byFile;
}

export function evaluateDiffCoverage({
  changedLinesByFile,
  lcovByFile,
  threshold = DEFAULT_THRESHOLD,
  includePrefixes = DEFAULT_INCLUDE_PREFIXES,
  bundleGovernedFiles = DEFAULT_BUNDLE_GOVERNED_FILES,
}) {
  const minThreshold = parseThreshold(threshold);
  const perFile = [];
  const unmeasuredFiles = [];
  const bundleDisclosures = [];
  let totalExecutable = 0;
  let totalHit = 0;

  for (const [file, changedLines] of [...changedLinesByFile.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    if (!includePrefixes.some((prefix) => file.startsWith(prefix))) continue;
    if (file.endsWith(".d.ts") || !/\.(?:[cm]?ts|[cm]?js)$/u.test(file)) continue;
    if (changedLines.size === 0) continue;

    const hits = lcovByFile.get(file);
    if (!hits) {
      if (bundleGovernedFiles.has(file)) {
        bundleDisclosures.push({ file, changedLineCount: changedLines.size });
      } else {
        unmeasuredFiles.push(file);
      }
      continue;
    }

    let executable = 0;
    let covered = 0;
    const uncoveredLines = [];
    for (const line of [...changedLines].sort((a, b) => a - b)) {
      if (!hits.has(line)) continue;
      executable += 1;
      if ((hits.get(line) ?? 0) > 0) covered += 1;
      else uncoveredLines.push(line);
    }
    if (executable === 0) continue;
    totalExecutable += executable;
    totalHit += covered;
    perFile.push({
      file,
      executable,
      covered,
      pct: (covered * 100) / executable,
      uncoveredLines,
    });
  }

  if (unmeasuredFiles.length > 0) {
    return {
      applicable: true,
      passed: false,
      threshold: minThreshold,
      totalExecutable,
      totalHit,
      pct: totalExecutable > 0 ? (totalHit * 100) / totalExecutable : 0,
      perFile,
      unmeasuredFiles,
      bundleDisclosures,
    };
  }

  if (totalExecutable === 0) {
    return {
      applicable: bundleDisclosures.length > 0,
      passed: true,
      threshold: minThreshold,
      totalExecutable: 0,
      totalHit: 0,
      pct: 100,
      perFile,
      unmeasuredFiles,
      bundleDisclosures,
    };
  }

  const pct = (totalHit * 100) / totalExecutable;
  const passed = totalHit * 100 >= minThreshold * totalExecutable;
  return {
    applicable: true,
    passed,
    threshold: minThreshold,
    totalExecutable,
    totalHit,
    pct,
    perFile,
    unmeasuredFiles,
    bundleDisclosures,
  };
}

function parseArgs(argv) {
  const opts = {
    base: process.env.DIFF_COVERAGE_BASE || process.env.BASE_SHA || "main",
    head: null,
    lcov: process.env.COVERAGE_FILE || "coverage/lcov.info",
    threshold: process.env.DIFF_COVERAGE_THRESHOLD || DEFAULT_THRESHOLD,
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--base" && argv[i + 1]) opts.base = argv[++i];
    else if (argv[i] === "--head" && argv[i + 1]) opts.head = argv[++i];
    else if (argv[i] === "--lcov" && argv[i + 1]) opts.lcov = argv[++i];
    else if (argv[i] === "--threshold" && argv[i + 1]) opts.threshold = argv[++i];
  }
  return opts;
}

function collectChangedLines(repoRoot, base, head) {
  const safeBase = validateGitRef(base, "--base");
  if (head !== null) {
    const safeHead = validateGitRef(head, "--head");
    const diffText = execFileSync(
      "git",
      [
        "diff",
        "--unified=0",
        "--no-color",
        "--end-of-options",
        `${safeBase}...${safeHead}`,
        "--",
        "src/",
      ],
      { cwd: repoRoot, encoding: "utf8" },
    );
    return parseUnifiedDiffChangedLines(diffText);
  }

  const mergeBase = execFileSync("git", ["merge-base", "--", safeBase, "HEAD"], {
    cwd: repoRoot,
    encoding: "utf8",
  }).trim();
  const diffText = execFileSync(
    "git",
    ["diff", "--unified=0", "--no-color", "--end-of-options", mergeBase, "--", "src/"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  const changed = parseUnifiedDiffChangedLines(diffText);

  const untrackedOut = execFileSync(
    "git",
    ["ls-files", "--others", "--exclude-standard", "--", "src/"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  for (const relRaw of untrackedOut.split(/\r?\n/u)) {
    const rel = relRaw.trim().replaceAll("\\", "/");
    if (!rel) continue;
    const lineCount = readFileSync(path.join(repoRoot, rel), "utf8").split(/\r?\n/u).length;
    const lines = new Set();
    for (let i = 1; i <= lineCount; i += 1) lines.add(i);
    changed.set(rel, lines);
  }
  return changed;
}

function appendStepSummary(line) {
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`, "utf8");
  }
}

function main() {
  const repoRoot = path.resolve(import.meta.dirname, "../..");
  const opts = parseArgs(process.argv.slice(2));
  const lcovText = readFileSync(path.resolve(repoRoot, opts.lcov), "utf8");
  const changedLinesByFile = collectChangedLines(repoRoot, opts.base, opts.head);
  const lcovByFile = parseLcovLineHits(lcovText);
  const report = evaluateDiffCoverage({
    changedLinesByFile,
    lcovByFile,
    threshold: opts.threshold,
  });

  for (const item of report.bundleDisclosures) {
    process.stdout.write(
      `${item.file}: ${item.changedLineCount} changed line(s) governed by main.js bundle coverage floor (no standalone Node LCOV record).\n`,
    );
  }

  if (report.unmeasuredFiles.length > 0) {
    const msg = `Unmeasured changed src/ files absent from LCOV: ${report.unmeasuredFiles.join(", ")}`;
    appendStepSummary(`PR diff coverage: FAIL (${msg})`);
    throw new Error(msg);
  }

  if (!report.applicable) {
    const msg = `DIFF COVERAGE: NOT_APPLICABLE (0 changed executable lines in src/ against ${opts.base}).`;
    process.stdout.write(`${msg}\n`);
    appendStepSummary(`PR diff coverage: NOT_APPLICABLE (0 changed src/ executable lines)`);
    return;
  }

  if (report.totalExecutable === 0 && report.bundleDisclosures.length > 0) {
    const files = report.bundleDisclosures.map((d) => d.file).join(", ");
    const msg = `DIFF COVERAGE: BUNDLE_FLOOR_ONLY (${files} governed by main.js >= 95% floor).`;
    process.stdout.write(`${msg}\n`);
    appendStepSummary(`PR diff coverage: PASS (bundle floor covers ${files})`);
    return;
  }

  for (const item of report.perFile) {
    const suffix = item.uncoveredLines.length
      ? ` uncovered=[${item.uncoveredLines.join(",")}]`
      : "";
    process.stdout.write(
      `${item.file}: ${item.covered}/${item.executable} (${item.pct.toFixed(2)}%)${suffix}\n`,
    );
  }
  process.stdout.write(
    `Total diff coverage: ${report.totalHit}/${report.totalExecutable} (${report.pct.toFixed(2)}%, floor ${report.threshold}%)\n`,
  );
  if (!report.passed) {
    appendStepSummary(`PR diff coverage: FAIL (${report.pct.toFixed(2)}% < ${report.threshold}%)`);
    throw new Error(
      `PR diff coverage ${report.pct.toFixed(2)}% is below floor ${report.threshold}%.`,
    );
  }
  appendStepSummary(
    `PR diff coverage: PASS (${report.totalHit}/${report.totalExecutable}, ${report.pct.toFixed(2)}% >= ${report.threshold}%)`,
  );
  process.stdout.write("DIFF COVERAGE PASSED.\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`DIFF COVERAGE FAILED: ${error.message}\n`);
    process.exitCode = 1;
  }
}
