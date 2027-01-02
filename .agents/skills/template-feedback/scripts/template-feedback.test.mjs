import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { buildNotice, buildStatus, readRecord, writeDecision } from "./template-feedback.mjs";

function initTempGitRepo() {
  const dir = mkdtempSync(path.join(os.tmpdir(), "vrn-tf-test-"));
  const gitEnv = {
    ...process.env,
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "safe.directory",
    GIT_CONFIG_VALUE_0: "*",
  };
  const run = (args) => {
    const res = spawnSync("git", args, { cwd: dir, encoding: "utf8", env: gitEnv });
    assert.equal(res.status, 0, res.stderr);
  };
  run(["init", "-q"]);
  run(["config", "user.name", "Test User"]);
  run(["config", "user.email", "test@example.invalid"]);
  writeFileSync(
    path.join(dir, ".project-template.json"),
    JSON.stringify({ schema_version: 1, workspace_mode: "derived", project_name: "Demo" }),
    "utf8",
  );
  mkdirSync(path.join(dir, ".agents", "config"), { recursive: true });
  writeFileSync(path.join(dir, "AGENTS.md"), "# AGENTS\n", "utf8");
  run(["add", "."]);
  run(["commit", "-q", "-m", "chore: initial derived repo"]);
  return { dir, run };
}

describe("template-feedback (self-contained Node 26 ESM skill)", () => {
  it("handles on/off/record, weekly notice threshold, status diff, and invalid repo rejection", () => {
    const { dir, run } = initTempGitRepo();
    try {
      assert.throws(
        () => writeDecision(dir, "on", { repository: "bad repo name" }),
        /--repository/u,
      );
      assert.throws(() => writeDecision(dir, "record"), /not switched on/u);

      const saved = writeDecision(dir, "on", {
        repository: "owner/Project-Template",
        nowDateStr: "2027-01-02",
      });
      assert.equal(saved.enabled, true);
      assert.equal(saved.repository, "owner/Project-Template");
      assert.ok(readRecord(dir, "2027-01-12"));

      // Weekly notice fires after >= 7 days from the derived start / last report date.
      const due = buildNotice(dir, "2027-01-12");
      assert.match(due, /Template feedback:/u);
      assert.match(due, /template-feedback\.mjs/u);

      // Modify a shared file and check status output.
      writeFileSync(path.join(dir, "AGENTS.md"), "# AGENTS updated\n", "utf8");
      run(["add", "AGENTS.md"]);
      run(["commit", "-q", "-m", "docs: update AGENTS"]);
      const statusText = buildStatus(dir, "2027-01-12");
      assert.match(statusText, /Switched on\./u);
      assert.match(statusText, /AGENTS\.md/u);

      // Recording advances reported date so notice goes quiet on that day.
      writeDecision(dir, "record", { nowDateStr: "2027-01-12" });
      assert.equal(buildNotice(dir, "2027-01-12"), "");

      // Switching off suppresses notices cleanly even weeks later.
      writeDecision(dir, "off", { nowDateStr: "2027-01-12" });
      assert.equal(buildNotice(dir, "2027-01-30"), "");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("never references repository-root scripts/ or tests/ and rejects flag-like CLI values", () => {
    const scriptPath = path.join(import.meta.dirname, "template-feedback.mjs");
    const scriptText = readFileSync(scriptPath, "utf8");
    assert.equal(/(?:\.\.\/){3,}(?:scripts|tests)\//u.test(scriptText), false);
    assert.equal(/scripts\/(?:harness|validation|lib)\//u.test(scriptText), false);

    const bad = spawnSync(process.execPath, [scriptPath, "on", "--root", "--unnamed"], {
      encoding: "utf8",
    });
    assert.notEqual(bad.status, 0);
  });

  it("rejects dangling symlinks at template-feedback.json without writing outside repo root", () => {
    const { dir } = initTempGitRepo();
    const outsideTarget = path.join(os.tmpdir(), `vrn-outside-${Date.now()}.json`);
    try {
      const linkPath = path.join(dir, ".agents", "config", "template-feedback.json");
      let created = false;
      try {
        symlinkSync(outsideTarget, linkPath);
        created = true;
      } catch (error) {
        if (error?.code !== "EPERM" && error?.code !== "EACCES") throw error;
      }
      if (created) {
        assert.throws(
          () => writeDecision(dir, "on", { repository: "owner/Project-Template" }),
          /traverses a symlink/u,
        );
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(outsideTarget, { force: true });
    }
  });
});
