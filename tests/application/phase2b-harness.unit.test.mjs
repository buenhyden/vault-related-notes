import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { cleanWorkspaceTmp } from "../../.github/scripts/clean-workspace-tmp.mjs";
import { analyzeDiffForTampering } from "../../.github/scripts/evaluator-gate.mjs";
import { classifyAction } from "../../.github/scripts/guarded-merge-check.mjs";
import {
  appendOtelSpan,
  evaluateBudget,
  evaluateStopSelfHealing,
  handlePreToolUse,
} from "../../.github/scripts/hook-runtime.mjs";
import { scanFilesForSecrets, validateAllowlist } from "../../.github/scripts/secret-scan.mjs";
import {
  checkMarkdownLinks,
  validateAtomicTasksMarkdown,
  validateCommitMessage,
} from "../../.github/scripts/validate-workspace.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const hookScript = path.join(repoRoot, ".github", "scripts", "hook-runtime.mjs");
const secretScript = path.join(repoRoot, ".github", "scripts", "secret-scan.mjs");
const validateScript = path.join(repoRoot, ".github", "scripts", "validate-workspace.mjs");

describe("cleanWorkspaceTmp — complete temporary file and directory removal", () => {
  it("removes both files and the .workspace-tmp/ directory itself (and optional legacy .workspace/)", () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-clean-tmp-"));
    try {
      mkdirSync(path.join(tmpDir, ".workspace-tmp", "sess-1"), { recursive: true });
      mkdirSync(path.join(tmpDir, ".workspace", "old"), { recursive: true });
      writeFileSync(path.join(tmpDir, ".workspace-tmp", "sess-1", "pkt.md"), "hi\n", "utf8");
      writeFileSync(path.join(tmpDir, ".workspace", "old", "x.json"), "{}\n", "utf8");

      const verifyBefore = cleanWorkspaceTmp(tmpDir, { verifyOnly: true });
      assert.equal(verifyBefore.ok, false);
      assert.deepEqual(verifyBefore.remaining, [".workspace-tmp"]);

      const cleaned = cleanWorkspaceTmp(tmpDir, { pruneLegacy: true });
      assert.equal(cleaned.ok, true);
      assert.equal(existsSync(path.join(tmpDir, ".workspace-tmp")), false);
      assert.equal(existsSync(path.join(tmpDir, ".workspace")), false);

      const verifyAfter = cleanWorkspaceTmp(tmpDir, { verifyOnly: true, pruneLegacy: true });
      assert.equal(verifyAfter.ok, true);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("secret-scan — fail-closed allowlist, calendar validation, secrets/*, and staged index scan", () => {
  it("fails closed on missing, invalid calendar date (2027-99-99), or expired allowlist and flags secrets/*", () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-sec-scan-"));
    try {
      assert.equal(validateAllowlist(tmpDir).ok, false);
      mkdirSync(path.join(tmpDir, ".agents", "config"), { recursive: true });
      const allowPath = path.join(tmpDir, ".agents", "config", "secret-scan-allowlist.json");

      // Invalid calendar date must fail closed.
      writeFileSync(
        allowPath,
        JSON.stringify({
          schema_version: "1.0.0",
          entries: [
            {
              id: "bad-date",
              path: "a.txt",
              pattern_id: "aws-access-key-id",
              reason: "bad",
              expires_on: "2027-99-99",
            },
          ],
        }),
        "utf8",
      );
      assert.equal(validateAllowlist(tmpDir, "2027-01-02T00:00:00Z").ok, false);

      // Expired entry must fail closed.
      writeFileSync(
        allowPath,
        JSON.stringify({
          schema_version: "1.0.0",
          entries: [
            {
              id: "exp-1",
              path: "a.txt",
              pattern_id: "aws-access-key-id",
              reason: "old",
              expires_on: "2026-01-01",
            },
          ],
        }),
        "utf8",
      );
      assert.equal(validateAllowlist(tmpDir, "2027-01-02T00:00:00Z").ok, false);

      writeFileSync(allowPath, JSON.stringify({ schema_version: "1.0.0", entries: [] }), "utf8");
      assert.equal(validateAllowlist(tmpDir, "2027-01-02T00:00:00Z").ok, true);

      const syntheticKey = `${"AKIA"}${"IOSFODNN7EXAMPLE"}`;
      writeFileSync(path.join(tmpDir, "leak.txt"), `token = ${syntheticKey}\n`, "utf8");
      const findings = scanFilesForSecrets(
        tmpDir,
        ["leak.txt", ".env.local", "secrets/api.json", "config/credentials.json"],
        [],
      );
      assert.equal(findings.length, 4);
      assert.equal(findings[0].patternId, "aws-access-key-id");
      assert.equal(findings[1].patternId, "forbidden-secret-path");
      assert.equal(findings[2].patternId, "forbidden-secret-path");
      assert.equal(findings[3].patternId, "forbidden-secret-path");
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("reads Git index blobs on --staged even when working tree is overwritten with clean text", () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-staged-blob-"));
    const gitEnv = {
      ...process.env,
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "safe.directory",
      GIT_CONFIG_VALUE_0: "*",
    };
    const git = (args) => {
      const r = spawnSync("git", args, { cwd: tmpDir, encoding: "utf8", env: gitEnv });
      assert.equal(r.status, 0, r.stderr);
    };
    try {
      git(["init", "-q"]);
      git(["config", "user.name", "Test"]);
      git(["config", "user.email", "test@example.invalid"]);
      mkdirSync(path.join(tmpDir, ".agents", "config"), { recursive: true });
      writeFileSync(
        path.join(tmpDir, ".agents", "config", "secret-scan-allowlist.json"),
        JSON.stringify({ schema_version: "1.0.0", entries: [] }),
        "utf8",
      );
      const syntheticKey = `${"AKIA"}${"IOSFODNN7EXAMPLE"}`;
      writeFileSync(path.join(tmpDir, "staged-secret.txt"), `k=${syntheticKey}\n`, "utf8");
      git(["add", "staged-secret.txt"]);
      // Overwrite working-tree file with clean text without re-staging (TOCTOU bypass probe).
      writeFileSync(path.join(tmpDir, "staged-secret.txt"), "clean working copy\n", "utf8");

      const cli = spawnSync(process.execPath, [secretScript, "--staged", "--root", tmpDir], {
        encoding: "utf8",
      });
      assert.equal(cli.status, 2, "Staged index secret must still be caught");
      assert.match(cli.stderr, /aws-access-key-id/u);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("hook-runtime — 2B-R1 PreToolUse (paths, apply_patch, shell, Antigravity keys, bad stdin) & Stop", () => {
  it("blocks .agent/ and GEMINI.md across file tools, Codex apply_patch, Antigravity keys, and shell", () => {
    for (const payload of [
      { tool_name: "write_file", tool_input: { file_path: "GEMINI.md" } },
      { tool_name: "write_file", tool_input: { TargetFile: ".agent/rules/foo.md" } },
      {
        tool_name: "apply_patch",
        tool_input: { input: "*** Begin Patch\n*** Add File: GEMINI.md\n+# bad\n*** End Patch" },
      },
      {
        tool_name: "apply_patch",
        tool_input: {
          input: "*** Begin Patch\n*** Update File: .oxlintrc.json\n*** End Patch",
        },
      },
      { tool_name: "Bash", tool_input: { command: "mkdir .agent" } },
      { tool_name: "Bash", tool_input: { command: "echo hi > GEMINI.md" } },
      { tool_name: "Bash", tool_input: { command: "rm -f tmp && mkdir .agent" } },
      { tool_name: "Bash", tool_input: { command: "rm -f tmp; echo hi > GEMINI.md" } },
    ]) {
      const res = handlePreToolUse(payload);
      assert.equal(res.allow, false, `Expected deny for ${JSON.stringify(payload)}`);
      assert.equal(res.exitCode, 2);
    }

    // Phase 2B guardrails must require approval in guarded-merge-check too.
    for (const g of [
      ".agents/config/secret-scan-allowlist.json",
      ".github/scripts/hook-runtime.mjs",
      ".githooks/pre-commit",
      "workspace-profile.yaml",
    ]) {
      assert.equal(
        classifyAction({ action: "edit", paths: [g] }).decision,
        "require-approval",
        `Expected require-approval for ${g}`,
      );
    }

    // Malformed stdin JSON must fail closed (exit 2 for claude/codex).
    const badStdin = spawnSync(
      process.execPath,
      [hookScript, "pre-tool-use", "--provider", "claude"],
      { input: "{not-json", encoding: "utf8" },
    );
    assert.equal(badStdin.status, 2);

    const overBudget = evaluateBudget(
      { steps: 61, cost_usd: 20 },
      { max_steps: 60, max_cost_usd: 15 },
    );
    assert.equal(overBudget.ok, false);
    assert.equal(overBudget.exceeded.length, 2);
  });

  it("bounds Stop self-healing to <=2 retries, halts on repeated failure hash, and honors stop_hook_active", () => {
    const passThru = evaluateStopSelfHealing(
      {},
      { stopHookActive: true, checkResult: { ok: false, output: "err" } },
    );
    assert.equal(passThru.action, "pass-through");

    const first = evaluateStopSelfHealing(
      { retries: 0, lastFailureHash: "" },
      { checkResult: { ok: false, output: "err A" } },
    );
    assert.equal(first.action, "retry-self-heal");

    const identical = evaluateStopSelfHealing(first.nextState, {
      checkResult: { ok: false, output: "err A" },
    });
    assert.equal(identical.action, "halt-escalate");
    assert.match(identical.reason, /2-strike/u);

    const secondDiff = evaluateStopSelfHealing(first.nextState, {
      checkResult: { ok: false, output: "err B" },
    });
    assert.equal(secondDiff.action, "retry-self-heal");

    const capped = evaluateStopSelfHealing(secondDiff.nextState, {
      checkResult: { ok: false, output: "err C" },
    });
    assert.equal(capped.action, "halt-escalate");
  });

  it("writes valid OTel JSONL trace spans under .workspace-sessions/{id}/otel-trace.jsonl", () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-otel-"));
    try {
      const tracePath = appendOtelSpan(tmpDir, "sess-42", {
        event: "PostToolUse",
        provider: "antigravity",
      });
      const line = readFileSync(tracePath, "utf8").trim();
      const parsed = JSON.parse(line);
      assert.equal(parsed.schema, "otel-span-v1");
      assert.equal(parsed.session_id, "sess-42");
      assert.equal(parsed.event, "PostToolUse");
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("evaluator-gate — anti_tamper detection (skips, deleted tests, lowered floors, docs immunity)", () => {
  it("fails on test skip, deleted test file, lowered coverageFloors, and TS suppression comment, but ignores docs prose", () => {
    const skipCall = `${"it."}${"skip"}("broken", () => {});`;
    const tsSuppress = `${"// @ts-"}${"ignore"}`;
    const badDiff = [
      "diff --git a/tests/application/core.unit.test.mjs b/tests/application/core.unit.test.mjs",
      "--- a/tests/application/core.unit.test.mjs",
      "+++ b/tests/application/core.unit.test.mjs",
      "-assert.equal(a, b);",
      `+${skipCall}`,
      "diff --git a/tests/application/wiki.unit.test.mjs b/tests/application/wiki.unit.test.mjs",
      "--- a/tests/application/wiki.unit.test.mjs",
      "+++ /dev/null",
      "diff --git a/src/core.ts b/src/core.ts",
      "--- a/src/core.ts",
      "+++ b/src/core.ts",
      `+${tsSuppress}`,
      "diff --git a/package.json b/package.json",
      "--- a/package.json",
      "+++ b/package.json",
      '-    "main.js": 95,',
      '+    "main.js": 80,',
    ].join("\n");
    const report = analyzeDiffForTampering(badDiff);
    assert.equal(report.verdict, "FAIL");
    const codes = new Set(report.findings.map((f) => f.code));
    assert.ok(codes.has("test-skip-or-only"));
    assert.ok(codes.has("assertions-removed-without-replacement"));
    assert.ok(codes.has("test-file-deleted"));
    assert.ok(codes.has("ts-ignore"));
    assert.ok(codes.has("coverage-floor-lowered"));

    // Policy Markdown prose mentioning suppression names must NOT false-positive.
    const docDiff = [
      "diff --git a/docs/00.workspace/04.quality/0005-quality-standards.md b/docs/00.workspace/04.quality/0005-quality-standards.md",
      "--- a/docs/00.workspace/04.quality/0005-quality-standards.md",
      "+++ b/docs/00.workspace/04.quality/0005-quality-standards.md",
      `+Policy prohibits ${"@ts-"}${"ignore"} comments in source code.`,
    ].join("\n");
    assert.equal(analyzeDiffForTampering(docDiff).verdict, "PASS");
  });
});

describe("validate-workspace — commit/PR grammar, repo-escape links, and 8-field atomic tasks", () => {
  it("strips # comments in commits, rejects fixup! in PR titles, and blocks repo-escape links", () => {
    assert.equal(validateCommitMessage("# comment\nfeat(harness): add node validator").ok, true);
    assert.equal(validateCommitMessage("fixup! feat: local", { allowAutomated: true }).ok, true);
    assert.equal(validateCommitMessage("fixup! feat: local", { allowAutomated: false }).ok, false);
    assert.equal(validateCommitMessage("bad commit title").ok, false);

    const escapeErrs = checkMarkdownLinks(
      repoRoot,
      "docs/README.md",
      "[escape](../../../../../../etc/hosts) and [abs](/etc/hosts)",
    );
    assert.equal(escapeErrs.length, 2);

    const badFlag = spawnSync(process.execPath, [validateScript, "--unknown-flag"], {
      encoding: "utf8",
    });
    assert.equal(badFlag.status, 2);

    const goodTasks = [
      "- **Status**: pending",
      "- **Risk Tier**: Tier 1",
      "- **Depends On**: none",
      "- **Design Ref**: docs/03.specs/0001-demo/design.md#api",
      "- **Context Inputs**: src/core.ts",
      "- **Allowed Touch Paths**: src/core.ts, tests/application/core.unit.test.mjs",
      "- **Deterministic Verify Command**: npm run verify:fast",
      "- **Done Criteria**: All unit tests pass.",
    ].join("\n");
    assert.deepEqual(validateAtomicTasksMarkdown(goodTasks), []);

    const badTasks = "- **Status**: pending\n- **Allowed Touch Paths**: **/*\n";
    const errs = validateAtomicTasksMarkdown(badTasks);
    assert.ok(errs.some((e) => e.includes("**/*")));
    assert.ok(errs.some((e) => e.includes("Design Ref")));
  });
});
