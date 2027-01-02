import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { analyzeCodificationInputs } from "../../.github/scripts/request-codification-review.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const codifyScript = path.join(repoRoot, ".github", "scripts", "request-codification-review.mjs");

describe("analyzeCodificationInputs — periodic request-to-harness codification", () => {
  const existingSkills = [
    {
      name: "wiki-api-client-contract",
      description: "Read-only Wiki HTTPS API client header validation and error sanitization",
    },
    {
      name: "obsidian-plugin-testing",
      description: "Node 26 unit, contract, and coverage checks for the plugin",
    },
  ];

  it("prioritizes 0-token guard first, merges into matching existing skills, and ignores singletons", () => {
    const report = analyzeCodificationInputs({
      cadence: "weekly",
      minRecurrence: 2,
      staleRulePruneDays: 30,
      nowIso: "2027-01-02T00:00:00Z",
      existingSkills,
      records: [
        {
          theme: "forbid process.env reads in src",
          source: "RB-1",
          deterministicEnforceable: true,
        },
        {
          theme: "forbid process.env reads in src",
          source: "RB-2",
          deterministicEnforceable: true,
        },
        {
          theme: "wiki header sanitization edge case",
          source: "RB-3",
          kind: "procedure",
        },
        {
          theme: "wiki header sanitization edge case",
          source: "RB-4",
          kind: "procedure",
        },
        {
          theme: "one-off typo fix",
          source: "RB-5",
          kind: "procedure",
        },
      ],
      rules: [
        { path: ".agents/rules/obsidian-plugin.md", updatedAt: "2027-01-01T00:00:00Z" },
        { path: ".agents/rules/old-unused.md", updatedAt: "2026-11-15T00:00:00Z" },
        {
          path: ".agents/rules/telemetry-stale.md",
          lastTriggeredAt: "2026-11-01T00:00:00Z",
          updatedAt: "2027-01-01T00:00:00Z",
        },
      ],
    });

    assert.equal(report.cadence, "weekly");
    assert.equal(report.promotionCandidates.length, 2);
    const byTheme = new Map(report.promotionCandidates.map((c) => [c.theme, c]));
    assert.equal(byTheme.get("forbid process.env reads in src").targetLayer, "zero-token-guard");
    assert.equal(
      byTheme.get("wiki header sanitization edge case").targetLayer,
      "merge-existing-skill",
    );
    assert.equal(
      byTheme.get("wiki header sanitization edge case").mergeTarget,
      "wiki-api-client-contract",
    );
    assert.equal(report.staleRuleCandidates.length, 2);
    const byPath = new Map(report.staleRuleCandidates.map((r) => [r.path, r]));
    assert.equal(byPath.get(".agents/rules/old-unused.md").ageSource, "mtime-fallback");
    assert.match(byPath.get(".agents/rules/old-unused.md").recommendation, /mtime fallback/u);
    assert.equal(byPath.get(".agents/rules/telemetry-stale.md").ageSource, "telemetry");
  });

  it("does not misroute stopword/policy/path-invariant themes to unrelated skills", () => {
    const report = analyzeCodificationInputs({
      cadence: "daily",
      minRecurrence: 2,
      existingSkills,
      records: [
        { theme: "policy for the new workflow", kind: "policy" },
        { theme: "policy for the new workflow", kind: "policy" },
        { theme: "obsidian ribbon icon telemetry checklist", kind: "procedure" },
        { theme: "obsidian ribbon icon telemetry checklist", kind: "procedure" },
        { theme: "styles.css contrast token invariant", kind: "path-invariant" },
        { theme: "styles.css contrast token invariant", kind: "path-invariant" },
      ],
    });
    const byTheme = new Map(report.promotionCandidates.map((c) => [c.theme, c]));
    assert.equal(byTheme.get("policy for the new workflow").targetLayer, "governance");
    assert.equal(
      byTheme.get("styles.css contrast token invariant").targetLayer,
      "conditional-rule",
    );
    // "obsidian" is in skill name "obsidian-plugin-testing", so procedure matches existing skill.
    assert.equal(
      byTheme.get("obsidian ribbon icon telemetry checklist").targetLayer,
      "merge-existing-skill",
    );
  });

  it("routes genuinely unmatched procedures to new-skill and rejects invalid parameters", () => {
    const report = analyzeCodificationInputs({
      cadence: "weekly",
      minRecurrence: 2,
      existingSkills,
      records: [
        { theme: "release notes changelog formatting", kind: "procedure" },
        { theme: "release notes changelog formatting", kind: "procedure" },
      ],
    });
    assert.equal(report.promotionCandidates[0].targetLayer, "new-skill");

    assert.throws(() => analyzeCodificationInputs({ cadence: "hourly" }), RangeError);
    assert.throws(() => analyzeCodificationInputs({ minRecurrence: 0 }), RangeError);
    assert.throws(() => analyzeCodificationInputs({ staleRulePruneDays: -5 }), RangeError);
    assert.throws(() => analyzeCodificationInputs({ nowIso: "not-a-date" }), RangeError);
  });
});

describe("request-codification-review CLI — filesystem loader and fail-closed flags", () => {
  it("loads briefs, skills, rules (ignoring .md dirs) and fails closed on bad --root", () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-codify-probe-"));
    try {
      mkdirSync(path.join(tmpDir, ".agents", "config"), { recursive: true });
      mkdirSync(path.join(tmpDir, ".agents", "skills", "wiki-api-client-contract"), {
        recursive: true,
      });
      mkdirSync(path.join(tmpDir, ".agents", "rules"), { recursive: true });
      mkdirSync(path.join(tmpDir, ".workspace-sessions", "s1", "briefs", "nested.md"), {
        recursive: true,
      });
      writeFileSync(
        path.join(tmpDir, ".agents", "config", "project-binding.json"),
        JSON.stringify({
          periodic_request_codification: {
            cadence: "weekly",
            min_recurrence_threshold: 2,
            stale_rule_prune_days: 30,
          },
        }),
        "utf8",
      );
      writeFileSync(
        path.join(tmpDir, ".agents", "skills", "wiki-api-client-contract", "SKILL.md"),
        '---\nname: wiki-api-client-contract\ndescription: "Wiki API header check"\n---\n',
        "utf8",
      );
      const oldRule = path.join(tmpDir, ".agents", "rules", "old.md");
      writeFileSync(oldRule, "# Old rule\n", "utf8");
      const past = new Date(Date.now() - 45 * 86_400_000);
      utimesSync(oldRule, past, past);

      writeFileSync(
        path.join(tmpDir, ".workspace-sessions", "s1", "briefs", "RB-1.md"),
        "- codification_theme: wiki retry timeout handling\n",
        "utf8",
      );
      writeFileSync(
        path.join(tmpDir, ".workspace-sessions", "s1", "briefs", "RB-2.md"),
        "- codification_theme: wiki retry timeout handling\n",
        "utf8",
      );

      const ok = spawnSync(process.execPath, [codifyScript, "--root", tmpDir, "--json"], {
        encoding: "utf8",
      });
      assert.equal(ok.status, 0, ok.stderr);
      const parsed = JSON.parse(ok.stdout);
      assert.equal(parsed.scannedRecords, 2);
      assert.equal(parsed.promotionCandidates.length, 1);
      assert.equal(parsed.promotionCandidates[0].mergeTarget, "wiki-api-client-contract");
      assert.equal(parsed.staleRuleCandidates.length, 1);
      assert.equal(parsed.staleRuleCandidates[0].ageSource, "mtime-fallback");

      // Fail-closed CLI probes
      for (const badArgs of [
        ["--root", "--json"],
        ["--root", path.join(tmpDir, "nonexistent-dir")],
        ["--bogus-flag"],
      ]) {
        const res = spawnSync(process.execPath, [codifyScript, ...badArgs], { encoding: "utf8" });
        assert.equal(res.status, 2, `Expected exit 2 for ${JSON.stringify(badArgs)}`);
      }
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
