/**
 * Pure unit tests for .github/scripts/triage-pr-review.mjs and the
 * trusted-base checkout boundary of .github/workflows/labeler.yml.
 * Runs directly in Node 26 without a build.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  analyzePullRequestFiles,
  classifySize,
  HIGH_RISK_LABEL,
  isHighRiskPath,
  renderSummary,
} from "../../.github/scripts/triage-pr-review.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");

test("classifySize maps effective line counts across XS through XL boundaries", () => {
  assert.deepEqual([0, 50, 51, 150, 151, 400, 401, 800, 801].map(classifySize), [
    "size/XS",
    "size/XS",
    "size/S",
    "size/S",
    "size/M",
    "size/M",
    "size/L",
    "size/L",
    "size/XL",
  ]);
});

test("isHighRiskPath flags plugin security, supply-chain, CI, and governance surfaces", () => {
  for (const risky of [
    "src/core.ts",
    "src/wiki.ts",
    "src/main.ts",
    "manifest.json",
    "package.json",
    "package-lock.json",
    "esbuild.config.mjs",
    ".pre-commit-config.yaml",
    ".oxlintrc.json",
    ".gitleaks.toml",
    ".gitleaksignore",
    ".ruff.toml",
    "ty.toml",
    ".agents/hooks.json",
    ".agents/governance/bootstrap.md",
    ".agents/roles/code-reviewer.md",
    ".agents/skills/change-review/SKILL.md",
    ".agents/rules/antigravity-workspace.md",
    ".agents/agents/code-reviewer.md",
    ".agents/config/interaction-policy.json",
    ".claude/settings.json",
    ".codex/hooks.json",
    "docs/00.workspace/04.quality/0001-approval-boundaries.md",
    "docs/00.workspace/03.process/0001-ci-cd-workflow.md",
    "docs/99.templates/registry.json",
    ".github/SECURITY.md",
    ".github/zizmor.yml",
    ".github/actionlint.yaml",
    ".github/CODEOWNERS",
    ".github/workflows/ci-global.yml",
    ".github/checks/check-coverage.sh",
    ".github/scripts/triage-pr-review.mjs",
    "scripts/harness/protected-branch-push.py",
  ]) {
    assert.equal(isHighRiskPath(risky), true, `${risky} must be high-risk`);
  }

  for (const ordinary of [
    "README.md",
    "CONTRIBUTING.md",
    "styles.css",
    "scripts/validation/validation_impact.py",
    "scripts/qa/contract-shards.py",
    "docs/00.workspace/05.environment/0001-environment-readiness.md",
    "tests/application/core.unit.test.mjs",
    "docs/05.operations/01.guides/0003-qa-cicd-workflow.md",
  ]) {
    assert.equal(isHighRiskPath(ordinary), false, `${ordinary} must not be high-risk`);
  }
});

test("analyzePullRequestFiles excludes lockfiles, catches renamed high-risk files, and renders summary", () => {
  const analysis = analyzePullRequestFiles([
    { filename: "package-lock.json", additions: 900, deletions: 200 },
    { filename: "src/helper.ts", previous_filename: "src/core.ts", additions: 30, deletions: 10 },
    { filename: ".github/workflows/ci-global.yml", additions: 5, deletions: 2 },
  ]);

  assert.equal(analysis.fileCount, 3);
  assert.equal(analysis.effectiveLines, 47);
  assert.equal(analysis.ignoredLines, 1100);
  assert.equal(analysis.sizeLabel, "size/XS");
  assert.deepEqual(analysis.highRiskFiles, [
    ".github/workflows/ci-global.yml",
    "package-lock.json",
    "src/core.ts",
  ]);

  const highRiskSummary = renderSummary(analysis);
  assert.match(highRiskSummary, new RegExp(HIGH_RISK_LABEL, "u"));
  assert.match(highRiskSummary, /Lockfile lines excluded from size\*\*: 1100/u);
  assert.doesNotMatch(highRiskSummary, /Size advisory/u);

  const largeOrdinary = analyzePullRequestFiles([
    { filename: "README.md", additions: 300, deletions: 150 },
  ]);
  assert.equal(largeOrdinary.sizeLabel, "size/L");
  assert.deepEqual(largeOrdinary.highRiskFiles, []);

  const largeSummary = renderSummary(largeOrdinary);
  assert.match(largeSummary, /Size advisory/u);
  assert.match(largeSummary, /confirm whether `low`, `medium`, or `high` applies/u);
});

test("labeler.yml checks out trusted base SHA without persisting credentials before running triage", () => {
  const workflow = readFileSync(path.join(repoRoot, ".github/workflows/labeler.yml"), "utf8");
  assert.doesNotMatch(workflow, /\bpull_request_target\b/u);
  assert.match(workflow, /ref:\s*\$\{\{\s*github\.event\.pull_request\.base\.sha\s*\}\}/u);
  assert.match(workflow, /sparse-checkout:\s*\.github\/scripts\/triage-pr-review\.mjs/u);
  assert.match(workflow, /persist-credentials:\s*false/u);
});
