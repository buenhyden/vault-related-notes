// Pure Node 26 ESM cleaner for transient agent workspace directories.
// Removes all files AND the .workspace-tmp/ directory itself on task completion.
import { lstatSync, rmSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const defaultRepoRoot = path.resolve(import.meta.dirname, "../..");

function inspectTarget(targetPath) {
  try {
    return { exists: true, stat: lstatSync(targetPath), error: null };
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") {
      return { exists: false, stat: null, error: null };
    }
    return { exists: false, stat: null, error };
  }
}

export function cleanWorkspaceTmp(
  rootDir = defaultRepoRoot,
  { pruneLegacy = false, verifyOnly = false } = {},
) {
  const resolvedRoot = path.resolve(rootDir);
  const rootInfo = inspectTarget(resolvedRoot);
  if (rootInfo.error || !rootInfo.exists || !rootInfo.stat.isDirectory()) {
    throw new Error(`Invalid repository root: ${resolvedRoot}`);
  }

  const targets = pruneLegacy ? [".workspace-tmp", ".workspace"] : [".workspace-tmp"];
  const removed = [];
  const remaining = [];

  for (const rel of targets) {
    const fullPath = path.join(resolvedRoot, rel);
    const info = inspectTarget(fullPath);
    if (info.error) {
      throw new Error(`Cannot inspect ${rel}: ${info.error.code || info.error.message}`);
    }
    if (!info.exists) continue;
    if (verifyOnly) {
      remaining.push(rel);
      continue;
    }
    if (info.stat.isSymbolicLink()) {
      rmSync(fullPath, { force: true });
    } else {
      rmSync(fullPath, { recursive: true, force: true });
    }
    const after = inspectTarget(fullPath);
    if (after.error || after.exists) {
      remaining.push(rel);
    } else {
      removed.push(rel);
    }
  }

  return {
    ok: remaining.length === 0,
    removed,
    remaining,
  };
}

function parseArgs(argv) {
  let pruneLegacy = false;
  let verifyOnly = false;
  let rootDir = defaultRepoRoot;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--prune-legacy") {
      pruneLegacy = true;
    } else if (arg === "--verify-clean") {
      verifyOnly = true;
    } else if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--root requires a directory path.");
      }
      rootDir = path.resolve(next);
      i += 1;
    } else {
      throw new Error(
        `Unknown flag "${arg}". Supported: --prune-legacy, --verify-clean, --root <dir>.`,
      );
    }
  }
  return { pruneLegacy, verifyOnly, rootDir };
}

function main(argv) {
  const opts = parseArgs(argv);
  const result = cleanWorkspaceTmp(opts.rootDir, {
    pruneLegacy: opts.pruneLegacy,
    verifyOnly: opts.verifyOnly,
  });
  if (!result.ok) {
    process.stderr.write(
      `CLEANUP FAILED: residual directories remain: ${result.remaining.join(", ")}\n`,
    );
    process.exitCode = 2;
    return;
  }
  if (opts.verifyOnly) {
    process.stdout.write("CLEANUP VERIFIED: no residual .workspace-tmp directory.\n");
    return;
  }
  process.stdout.write(
    result.removed.length > 0
      ? `CLEANUP PASSED: removed ${result.removed.join(", ")}\n`
      : "CLEANUP PASSED: already clean.\n",
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`CLEANUP ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
