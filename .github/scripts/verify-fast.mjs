// Fast, low-noise TypeScript/Node 26 verification loop for Vault Related Notes.
// Enforces 3-directory / 2-file AI agent layout guard (exit code 2 on legacy .agent/GEMINI.md),
// oxfmt --check, oxlint (--deny-warnings), incremental tsc --noEmit, and unit tests in <5s.
import { spawnSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";

const repoRoot = path.resolve(import.meta.dirname, "../..");

export const FORBIDDEN_LEGACY_DIRS = [".agent", ".gemini", ".cursor", ".windsurf"];
const FORBIDDEN_LEGACY_DIRS_LOWER = new Set(FORBIDDEN_LEGACY_DIRS.map((d) => d.toLowerCase()));
export const FORBIDDEN_INSTRUCTION_FILES = new Set([
  "GEMINI.md",
  "AGENTS.override.md",
  "CLAUDE.local.md",
  "CODEX.md",
]);
const FORBIDDEN_INSTRUCTION_FILES_LOWER = new Set(
  [...FORBIDDEN_INSTRUCTION_FILES].map((f) => f.toLowerCase()),
);
const SKIP_WALK_DIRS_LOWER = new Set([
  ".git",
  "node_modules",
  "coverage",
  ".workspace-env",
  ".venv",
  ".ruff_cache",
]);

function inspectPathNoFollow(target) {
  try {
    return { exists: true, stat: lstatSync(target), error: null };
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") {
      return { exists: false, stat: null, error: null };
    }
    return { exists: false, stat: null, error };
  }
}

export function checkAgentLayout(rootDir, { strictClean = false } = {}) {
  const violations = [];
  const rootInfo = inspectPathNoFollow(rootDir);
  if (rootInfo.error) {
    return {
      ok: false,
      violations: [
        `Layout root is unreadable: ${rootDir} (${rootInfo.error.code || rootInfo.error.message}).`,
      ],
    };
  }
  if (!rootInfo.exists || !rootInfo.stat.isDirectory()) {
    return {
      ok: false,
      violations: [`Layout root does not exist or is not a directory: ${rootDir}.`],
    };
  }

  if (strictClean) {
    const tmpInfo = inspectPathNoFollow(path.join(rootDir, ".workspace-tmp"));
    if (tmpInfo.error) {
      violations.push(
        `Cannot inspect .workspace-tmp/: ${tmpInfo.error.code || tmpInfo.error.message}.`,
      );
    } else if (tmpInfo.exists) {
      violations.push(
        "Residual temporary directory exists: .workspace-tmp/ (must be deleted on task completion).",
      );
    }
  }

  const stack = [rootDir];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      const relDir = path.relative(rootDir, dir).replaceAll("\\", "/") || ".";
      violations.push(
        `Unreadable directory during layout check: ${relDir} (${error.code || error.message}).`,
      );
      continue;
    }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const rel = path.relative(rootDir, fullPath).replaceAll("\\", "/");
      const lowerName = entry.name.toLowerCase();
      if (FORBIDDEN_LEGACY_DIRS_LOWER.has(lowerName)) {
        violations.push(
          `Forbidden legacy AI directory exists: ${rel}/ (allowed: .agents/, .claude/, .codex/ only).`,
        );
        continue;
      }
      if (FORBIDDEN_INSTRUCTION_FILES_LOWER.has(lowerName)) {
        violations.push(
          `Forbidden AI instruction file exists: ${rel} (allowed: AGENTS.md and CLAUDE.md only).`,
        );
        continue;
      }
      if (entry.isDirectory() && !SKIP_WALK_DIRS_LOWER.has(lowerName)) {
        stack.push(fullPath);
      }
    }
  }

  return { ok: violations.length === 0, violations };
}

function resolveNodeBin(pkgName, binName = pkgName) {
  const pkgDir = path.join(repoRoot, "node_modules", pkgName);
  const pkg = JSON.parse(readFileSync(path.join(pkgDir, "package.json"), "utf8"));
  const rel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.[binName];
  if (!rel) throw new Error(`Cannot resolve bin "${binName}" from package "${pkgName}".`);
  return path.join(pkgDir, rel);
}

function parseCliArgs(argv) {
  let strictClean = false;
  let layoutOnly = false;
  let customRoot = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--strict-clean") {
      strictClean = true;
    } else if (arg === "--layout-only") {
      layoutOnly = true;
    } else if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--root requires an explicit directory path.");
      }
      customRoot = path.resolve(next);
      i += 1;
    } else {
      throw new Error(
        `Unknown flag "${arg}". Supported: --strict-clean, --layout-only, --root <dir>.`,
      );
    }
  }

  if (customRoot && !layoutOnly) {
    throw new Error(
      "--root must be combined with --layout-only so subsequent checks match the target root.",
    );
  }

  return { strictClean, layoutOnly, targetRoot: customRoot || repoRoot };
}

function main(argv) {
  let options;
  try {
    options = parseCliArgs(argv);
  } catch (error) {
    process.stderr.write(`FAIL arguments: ${error.message}\n`);
    process.exitCode = 2;
    return;
  }

  const totalStart = performance.now();

  const layoutStart = performance.now();
  const layout = checkAgentLayout(options.targetRoot, { strictClean: options.strictClean });
  const layoutMs = Math.round(performance.now() - layoutStart);
  if (!layout.ok) {
    process.stderr.write(`FAIL layout (${layoutMs}ms)\n`);
    for (const violation of layout.violations) {
      process.stderr.write(`  - ${violation}\n`);
    }
    process.stderr.write(
      "Remediation: migrate active rules to .agents/ and AGENTS.md/CLAUDE.md, then remove forbidden entries.\n",
    );
    process.exitCode = 2;
    return;
  }
  process.stdout.write(`PASS layout (${layoutMs}ms)\n`);
  if (options.layoutOnly) {
    return;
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
        "tests/application/guarded-merge-check.unit.test.mjs",
        "tests/application/request-codification-review.unit.test.mjs",
        "tests/application/phase2b-harness.unit.test.mjs",
      ],
    },
  ];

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
      process.exitCode = result.status || 1;
      return;
    }
    process.stdout.write(`PASS ${step.name} (${elapsedMs}ms)\n`);
  }
  const totalMs = Math.round(performance.now() - totalStart);
  process.stdout.write(`verify:fast PASSED in ${totalMs}ms\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
