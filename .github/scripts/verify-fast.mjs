// Fast, low-noise TypeScript/Node 26 verification loop for Vault Related Notes.
// Runs oxfmt --check, oxlint (--deny-warnings), incremental tsc --noEmit, and unit tests in <5s.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";

const repoRoot = path.resolve(import.meta.dirname, "../..");

function resolveNodeBin(pkgName, binName = pkgName) {
  const pkgDir = path.join(repoRoot, "node_modules", pkgName);
  const pkg = JSON.parse(readFileSync(path.join(pkgDir, "package.json"), "utf8"));
  const rel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.[binName];
  if (!rel) throw new Error(`Cannot resolve bin "${binName}" from package "${pkgName}".`);
  return path.join(pkgDir, rel);
}

const steps = [
  {
    name: "oxfmt",
    args: [resolveNodeBin("oxfmt"), "--check", "."],
  },
  {
    name: "oxlint",
    args: [
      resolveNodeBin("oxlint"),
      "--deny-warnings",
      "src",
      "tests/application",
      "esbuild.config.mjs",
      ".github/scripts",
    ],
  },
  {
    name: "tsc",
    args: [resolveNodeBin("typescript", "tsc"), "--noEmit"],
  },
  {
    name: "unit",
    args: [
      "--test",
      "--test-reporter=dot",
      "tests/application/core.unit.test.mjs",
      "tests/application/wiki.unit.test.mjs",
      "tests/application/triage-pr-review.unit.test.mjs",
      "tests/application/check-diff-coverage.unit.test.mjs",
    ],
  },
];

const totalStart = performance.now();
for (const step of steps) {
  const start = performance.now();
  const result = spawnSync(process.execPath, step.args, {
    cwd: repoRoot,
    encoding: "utf8",
  });
  const elapsedMs = Math.round(performance.now() - start);
  if (result.error || result.status !== 0) {
    process.stderr.write(`FAIL ${step.name} (${elapsedMs}ms)\n`);
    if (result.error) process.stderr.write(`${result.error.message}\n`);
    if (result.stdout) process.stderr.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    process.exit(result.status || 1);
  }
  process.stdout.write(`PASS ${step.name} (${elapsedMs}ms)\n`);
}
const totalMs = Math.round(performance.now() - totalStart);
process.stdout.write(`verify:fast PASSED in ${totalMs}ms\n`);
