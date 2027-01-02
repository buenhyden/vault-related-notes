import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";
import {
  classifyAction,
  evaluateGuardedMerge,
} from "../../.github/scripts/guarded-merge-check.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const guardScript = path.join(repoRoot, ".github", "scripts", "guarded-merge-check.mjs");

describe("classifyAction — 3-tier High-Autonomy / Security / Deletion matrix", () => {
  it("hard-denies secret paths (including bare secrets, trailing slashes, and backslashes)", () => {
    for (const secretPath of [
      ".env",
      ".env/",
      ".env.local",
      ".env.production",
      ".env.example.secret",
      "secrets",
      "secrets/api.json",
      "secrets\\api.json",
      "certs/server.key",
      "certs/ca.pem",
      ".ssh/id_ed25519",
      "C:\\Users\\u\\.ssh\\id_ed25519",
      ".config/gh/hosts.yml",
      ".codex/auth.json",
      "config/credentials.json",
    ]) {
      assert.equal(
        classifyAction({ action: "read", paths: [secretPath] }).decision,
        "hard-deny",
        `Expected hard-deny for path ${secretPath}`,
      );
    }
    assert.equal(
      classifyAction({
        action: "delete",
        paths: ["secrets"],
        tracked: true,
        allowedTouchPaths: ["secrets"],
      }).decision,
      "hard-deny",
    );
  });

  it("hard-denies secret reads, force/protected pushes, hook bypasses, destructive rm/Remove-Item, and SQL DDL", () => {
    const hardDenyCommands = [
      // Secret command probes (POSIX, Windows backslash, prefixed, suffix-trick, home creds, certs)
      "cat ./.env",
      "cat subdir/.env.local",
      "cat /app/.env",
      "Get-Content .\\.env",
      "type secrets\\api.json",
      "type C:\\Users\\u\\.ssh\\id_ed25519",
      "cat .env.example.secret",
      "cat .env.template.prod",
      "cat certs/server.key",
      "cat ca.pem",
      "cat credentials.json",
      "cat ~/.config/gh/hosts.yml",
      "cat ~/.codex/auth.json",
      "cat $HOME/.ssh/id_rsa",
      "cat /home/user/.aws/credentials",
      // Protected-branch pushes & deletions, force pushes, refspecs, bulk pushes, global -C
      "git push --force origin feat/x",
      "git push --force-with-lease origin feat/x",
      "git push --force-with-lease=feat/x:abc1234 origin feat/x",
      "git push -f origin feat/x",
      "git.exe push --force origin feat/x",
      "git -C repo push --force origin feat/x",
      "git push origin +feat/x",
      "git push origin +HEAD:main",
      "git push origin main",
      "git push --repo origin main",
      "git push --repo=origin main",
      "git push origin :",
      "git push origin HEAD:refs/heads/main",
      "git push origin feat/x:main",
      "git push origin feat/x:refs/heads/main",
      "git push origin feat/a main",
      "git push origin -u main",
      "git -C . push origin main",
      "git push --all",
      "git push --branches",
      "git push --mirror",
      "git push origin :main",
      "git push origin --delete main",
      // Hook bypasses & admin merge
      "git commit --no-verify -m bypass",
      "git commit -nm bypass",
      "git commit -anm bypass",
      "git push --no-verify origin feat/x",
      "gh pr merge 42 --admin",
      "gh -R owner/repo pr merge 42 --admin",
      "gh pr merge 42 --admin=true",
      "gh.exe pr merge 42 --admin",
      // Protected hard reset & destructive rm / Remove-Item / SQL DDL
      "git reset --hard origin/main",
      "git reset --hard refs/remotes/origin/main",
      "rm -rf /",
      "/usr/bin/rm -rf /",
      "rm -rf .",
      "rm -fr .git",
      "rm -r -f /",
      "rm --recursive --force /",
      "rm -rf -- /",
      'rm -rf "/"',
      "rm -rf '.git'",
      "Remove-Item -Recurse -Force .git",
      "Remove-Item .git -Recurse -Force",
      "Remove-Item -Path .git -Recurse -Force",
      "DROP TABLE sessions;",
    ];
    for (const cmd of hardDenyCommands) {
      assert.equal(
        classifyAction({ action: "shell", command: cmd }).decision,
        "hard-deny",
        `Expected hard-deny for command: ${cmd}`,
      );
    }
  });

  it("allows reading .env.example, rm -rf .workspace-tmp, and routine autonomous repo actions", () => {
    assert.equal(
      classifyAction({ action: "read", paths: [".env.example"] }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({ action: "shell", command: "cat .env.example" }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({ action: "shell", command: "rm -rf .workspace-tmp" }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({
        action: "shell",
        command: "Remove-Item -Recurse -Force .workspace-tmp",
      }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({
        action: "edit",
        paths: ["src/core.ts", "tests/application/core.unit.test.mjs"],
      }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({ action: "shell", command: "git push -u origin feat/vrn-derived-hardening" })
        .decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({ action: "shell", command: 'git commit -m "-n"' }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({
        action: "delete",
        paths: [".workspace-tmp/session-1/packet.md"],
        tracked: false,
      }).decision,
      "auto-allow",
    );
    assert.equal(
      classifyAction({
        action: "delete",
        paths: ["docs/02.architecture/README.md"],
        tracked: true,
        allowedTouchPaths: ["docs/02.architecture"],
      }).decision,
      "auto-allow",
    );
  });

  it("blocks path traversal, case-folding, guardrail self-modification, R12 commands, and unknown actions", () => {
    // Guardrail self-modification bypass attempts (traversal, repeated ./, //, uppercase, active hooks/workflows)
    for (const badPath of [
      ".oxlintrc.json",
      ".OXLINTRC.JSON",
      "src/../.oxlintrc.json",
      "././.github/scripts/verify-fast.mjs",
      ".github//scripts/guarded-merge-check.mjs",
      ".pre-commit-config.yaml",
      ".claude/hooks/git-delivery-guard.py",
      "scripts/harness/runtime-guard.py",
      ".github/workflows/plugin-release.yml",
      "docs/00.workspace/04.quality/0001-approval-boundaries.md",
      "D:\\projects\\vault-related-notes\\.oxlintrc.json",
      "../.oxlintrc.json",
      "../outside-repo/file.ts",
      "/etc/hosts",
    ]) {
      assert.equal(
        classifyAction({ action: "edit", paths: [badPath] }).decision,
        "require-approval",
        `Expected require-approval for guardrail/external edit: ${badPath}`,
      );
    }

    // Malformed field types (e.g., string instead of string[]) fail closed
    assert.equal(
      classifyAction({ action: "edit", paths: ".oxlintrc.json" }).decision,
      "require-approval",
    );
    assert.equal(
      classifyAction({ action: "shell", command: ["rm", "-rf", "/"] }).decision,
      "require-approval",
    );

    // Non-edit mutating actions cannot bypass guardrail check
    assert.equal(
      classifyAction({ action: "write", paths: [".oxlintrc.json"] }).decision,
      "require-approval",
    );
    assert.equal(
      classifyAction({ action: "rename", paths: ["src/a.ts"] }).decision,
      "require-approval",
    );

    // Traversal escapes out of .workspace-tmp/ or allowedTouchPaths
    assert.equal(
      classifyAction({
        action: "delete",
        paths: [".workspace-tmp/../src/main.ts"],
        tracked: false,
      }).decision,
      "require-approval",
    );
    assert.equal(
      classifyAction({
        action: "delete",
        paths: [".workspace-tmp/../.oxlintrc.json"],
        tracked: false,
      }).decision,
      "require-approval",
    );
    assert.equal(
      classifyAction({
        action: "delete",
        paths: ["docs/02.architecture/../../src/main.ts"],
        tracked: true,
        allowedTouchPaths: ["docs/02.architecture"],
      }).decision,
      "require-approval",
    );

    // Untracked, out-of-scope, and >10 bulk deletions
    assert.equal(
      classifyAction({ action: "delete", paths: ["notes/untracked.md"], tracked: false }).decision,
      "require-approval",
    );
    assert.equal(
      classifyAction({
        action: "delete",
        paths: ["src/core.ts"],
        tracked: true,
        allowedTouchPaths: ["docs/02.architecture"],
      }).decision,
      "require-approval",
    );
    const bulk = Array.from({ length: 11 }, (_, i) => `src/f-${i}.ts`);
    assert.equal(
      classifyAction({
        action: "delete",
        paths: bulk,
        tracked: true,
        allowedTouchPaths: ["src"],
      }).decision,
      "require-approval",
    );

    // Approval Boundaries R12 & release/external commands
    for (const cmd of [
      "git reset --hard HEAD~1",
      "git clean -fdx",
      "git remote set-url origin https://example.com/repo.git",
      "gh repo edit --visibility public",
      "git push -d origin feat/x",
      "git tag 0.9.3",
    ]) {
      assert.equal(
        classifyAction({ action: "shell", command: cmd }).decision,
        "require-approval",
        `Expected require-approval for R12 command: ${cmd}`,
      );
    }
    assert.equal(classifyAction({ action: "production-deploy" }).decision, "require-approval");

    // Malformed / non-object inputs fail closed
    assert.equal(classifyAction(null).decision, "require-approval");
    assert.equal(classifyAction("rm -rf /").decision, "require-approval");
  });
});

describe("evaluateGuardedMerge — 4 mandatory autonomous merge gates", () => {
  it("allows autonomous merge only when all 4 gates pass without admin bypass", () => {
    const ok = evaluateGuardedMerge({
      verifyFastPassed: true,
      independentReviewerVerdict: "PASS",
      ciRequiredChecksPassed: true,
      mergeConflicts: 0,
    });
    assert.equal(ok.allowed, true);
    assert.equal(ok.decision, "auto-allow");
    assert.deepEqual(ok.failedGates, []);
  });

  it("holds merge when any gate is missing or payload is malformed, and hard-denies admin bypass", () => {
    const held = evaluateGuardedMerge({
      verifyFastPassed: true,
      independentReviewerVerdict: "FAIL",
      ciRequiredChecksPassed: false,
      mergeConflicts: 1,
    });
    assert.equal(held.allowed, false);
    assert.equal(held.decision, "hold");
    assert.equal(held.failedGates.length, 3);

    const malformed = evaluateGuardedMerge([]);
    assert.equal(malformed.allowed, false);
    assert.equal(malformed.decision, "hold");

    const denied = evaluateGuardedMerge({
      verifyFastPassed: true,
      independentReviewerVerdict: "PASS",
      ciRequiredChecksPassed: true,
      mergeConflicts: 0,
      adminBypass: true,
    });
    assert.equal(denied.allowed, false);
    assert.equal(denied.decision, "hard-deny");
  });
});

describe("guarded-merge-check CLI — fail-closed argument and exit-code contract", () => {
  it("exits 2 on missing, non-object, unknown-flag, or blocked payloads and exits 0 on auto-allow", () => {
    for (const args of [
      ["--classify"],
      ["--classify", "123"],
      ["--classify", "[]"],
      ["--classify", '"rm -rf /"'],
      ["--unknown", "{}"],
      ["--classify", JSON.stringify({ action: "shell", command: "git push --force origin feat" })],
      ["--check-merge", JSON.stringify({ verifyFastPassed: false })],
    ]) {
      const res = spawnSync(process.execPath, [guardScript, ...args], { encoding: "utf8" });
      assert.equal(res.status, 2, `Expected exit 2 for args ${JSON.stringify(args)}`);
    }

    const ok = spawnSync(
      process.execPath,
      [guardScript, "--classify", JSON.stringify({ action: "edit", paths: ["src/core.ts"] })],
      { encoding: "utf8" },
    );
    assert.equal(ok.status, 0, ok.stderr);
  });
});
