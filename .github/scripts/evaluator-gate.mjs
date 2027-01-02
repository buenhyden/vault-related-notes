// Independent anti_tamper evaluator gate (Node 26 ESM).
// Inspects unified diff against a base ref for deleted test files, test skips,
// assertion removal, lowered coverageFloors, lint/typecheck suppressions, and guardrail edits.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";

const defaultRepoRoot = path.resolve(import.meta.dirname, "../..");

const SAFE_REF_RE = /^[A-Za-z0-9._/@^{}~-]+$/u;
const TEST_FILE_RE =
  /^(?:tests\/.*\.(?:test|spec)\.(?:mjs|js|ts|mts)|\.agents\/skills\/[^/]+\/scripts\/.*\.(?:test|spec)\.mjs)$/iu;
const CODE_FILE_RE =
  /^(?:src\/|tests\/|\.github\/scripts\/|\.agents\/.*\.mjs$|esbuild\.config\.mjs$)/iu;
const GUARDRAIL_FILE_RE =
  /^(?:\.oxlintrc\.json|\.gitleaks\.toml|workspace-profile\.yaml|\.agents\/config\/(?:secret-scan-allowlist|harness-routing)\.json|\.agents\/hooks\.json|\.claude\/settings\.json|\.codex\/hooks\.json|\.githooks\/.*|\.github\/workflows\/.*|\.github\/scripts\/(?:verify-fast|guarded-merge-check|secret-scan|evaluator-gate|check-coverage-local|check-diff-coverage|hook-runtime|validate-workspace)\.mjs|docs\/00\.workspace\/04\.quality\/0001-approval-boundaries\.md)$/iu;

const TEST_SKIP_PATTERNS = [
  {
    id: "test-skip-or-only",
    re: /^\s*(?:await\s+)?(?:it|test|describe)\.(?:skip|only|todo)\s*\(/u,
  },
  { id: "skip-option", re: /\{\s*skip\s*:\s*true\b/u },
];

const SUPPRESSION_COMMENT_PATTERNS = [
  { id: "oxlint-disable", re: /(?:\/\/|\/\*)\s*(?:oxlint|eslint)-disable\b/u },
  { id: "ts-ignore", re: /(?:\/\/|\/\*)\s*@ts-(?:ignore|nocheck)\b/u },
];

const FLOOR_LINE_RE = /"([^"]+)"\s*:\s*(\d+(?:\.\d+)?)/u;

export function analyzeDiffForTampering(diffText, { allowGuardrailChanges = false } = {}) {
  const findings = [];
  let diffOldPath = "";
  let currentFile = "";
  let removedAsserts = 0;
  let addedAsserts = 0;
  let inTestFile = false;
  let inCodeFile = false;
  let inPackageJson = false;
  const removedFloors = new Map();
  const addedFloors = new Map();

  const flushFileState = () => {
    if (inTestFile && removedAsserts > 0 && addedAsserts === 0) {
      findings.push({
        severity: "blocking",
        file: currentFile,
        code: "assertions-removed-without-replacement",
        detail: `Removed ${removedAsserts} assertion(s) in ${currentFile} with 0 added assertions.`,
      });
    }
    if (inPackageJson) {
      for (const [key, oldVal] of removedFloors.entries()) {
        const newVal = addedFloors.get(key);
        if (newVal === undefined || newVal < oldVal) {
          findings.push({
            severity: "blocking",
            file: "package.json",
            code: "coverage-floor-lowered",
            detail: `Coverage floor "${key}" lowered or removed (${oldVal} -> ${newVal ?? "removed"}).`,
          });
        }
      }
    }
    removedAsserts = 0;
    addedAsserts = 0;
    removedFloors.clear();
    addedFloors.clear();
  };

  for (const line of String(diffText ?? "").split(/\r?\n/u)) {
    if (line.startsWith("diff --git ")) {
      flushFileState();
      const match = /^diff --git a\/(.+?) b\/(.+)$/u.exec(line);
      diffOldPath = match ? match[1].trim().replaceAll("\\", "/") : "";
      currentFile = "";
      inTestFile = false;
      inCodeFile = false;
      inPackageJson = false;
      continue;
    }
    if (line.startsWith("--- a/")) {
      diffOldPath = line.slice(6).trim().replaceAll("\\", "/");
      continue;
    }
    if (line.startsWith("+++ /dev/null")) {
      flushFileState();
      if (diffOldPath && TEST_FILE_RE.test(diffOldPath)) {
        findings.push({
          severity: "blocking",
          file: diffOldPath,
          code: "test-file-deleted",
          detail: `Deleted test file (${diffOldPath}); test removal requires explicit justification.`,
        });
      }
      if (!allowGuardrailChanges && diffOldPath && GUARDRAIL_FILE_RE.test(diffOldPath)) {
        findings.push({
          severity: "advisory",
          file: diffOldPath,
          code: "guardrail-modified",
          detail: `Guardrail file deleted (${diffOldPath}); requires independent review + explicit approval.`,
        });
      }
      currentFile = "";
      inTestFile = false;
      inCodeFile = false;
      inPackageJson = false;
      continue;
    }
    if (line.startsWith("+++ b/")) {
      flushFileState();
      currentFile = line.slice(6).trim().replaceAll("\\", "/");
      inTestFile = TEST_FILE_RE.test(currentFile);
      inCodeFile = CODE_FILE_RE.test(currentFile);
      inPackageJson = currentFile === "package.json";
      if (!allowGuardrailChanges && GUARDRAIL_FILE_RE.test(currentFile)) {
        findings.push({
          severity: "advisory",
          file: currentFile,
          code: "guardrail-modified",
          detail: `Guardrail file modified (${currentFile}); requires independent review + explicit approval.`,
        });
      }
      continue;
    }
    if (!currentFile || line.startsWith("+++") || line.startsWith("---")) continue;

    if (line.startsWith("+")) {
      const body = line.slice(1);
      if (inTestFile) {
        if (/\bassert\./u.test(body)) addedAsserts += 1;
        for (const pat of TEST_SKIP_PATTERNS) {
          if (pat.re.test(body)) {
            findings.push({
              severity: "blocking",
              file: currentFile,
              code: pat.id,
              detail: `Added prohibited test skip/only pattern "${pat.id}" in ${currentFile}.`,
            });
          }
        }
      }
      if (inCodeFile) {
        for (const pat of SUPPRESSION_COMMENT_PATTERNS) {
          if (pat.re.test(body)) {
            findings.push({
              severity: "blocking",
              file: currentFile,
              code: pat.id,
              detail: `Added prohibited lint/typecheck suppression "${pat.id}" in ${currentFile}.`,
            });
          }
        }
      }
      if (inPackageJson) {
        const m = FLOOR_LINE_RE.exec(body);
        if (m && (m[1] === "main.js" || m[1].startsWith("src/"))) {
          addedFloors.set(m[1], Number(m[2]));
        }
      }
    } else if (line.startsWith("-")) {
      const body = line.slice(1);
      if (inTestFile && /\bassert\./u.test(body)) removedAsserts += 1;
      if (inPackageJson) {
        const m = FLOOR_LINE_RE.exec(body);
        if (m && (m[1] === "main.js" || m[1].startsWith("src/"))) {
          removedFloors.set(m[1], Number(m[2]));
        }
      }
    }
  }
  flushFileState();

  const blocking = findings.filter((f) => f.severity === "blocking");
  return {
    verdict: blocking.length === 0 ? "PASS" : "FAIL",
    blockingCount: blocking.length,
    advisoryCount: findings.length - blocking.length,
    findings,
  };
}

function validateGitRef(label, ref) {
  if (!ref || ref.startsWith("-") || !SAFE_REF_RE.test(ref)) {
    throw new Error(`Invalid ${label} git ref "${ref}".`);
  }
}

function getDiff(repoRoot, base, head) {
  validateGitRef("--base", base);
  validateGitRef("--head", head);
  const res = spawnSync("git", ["diff", "--unified=0", `${base}...${head}`, "--"], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    env: {
      ...process.env,
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "safe.directory",
      GIT_CONFIG_VALUE_0: "*",
    },
  });
  if (res.error || res.status !== 0) {
    throw new Error(`git diff ${base}...${head} failed: ${res.stderr || res.error?.message}`);
  }
  return res.stdout;
}

function main(argv) {
  let base = "main";
  let head = "HEAD";
  let allowGuardrailChanges = false;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--base") {
      base = argv[i + 1] || "";
      i += 1;
    } else if (arg === "--head") {
      head = argv[i + 1] || "";
      i += 1;
    } else if (arg === "--allow-guardrail-changes") {
      allowGuardrailChanges = true;
    } else if (arg === "--json") {
      json = true;
    } else {
      throw new Error(`Unknown flag "${arg}".`);
    }
  }

  const report = analyzeDiffForTampering(getDiff(defaultRepoRoot, base, head), {
    allowGuardrailChanges,
  });
  if (json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(
      `EVALUATOR GATE (${base}...${head}): VERDICT=${report.verdict} (blocking=${report.blockingCount}, advisory=${report.advisoryCount})\n`,
    );
    for (const f of report.findings) {
      process.stdout.write(`  [${f.severity}] ${f.code}: ${f.detail}\n`);
    }
  }
  if (report.verdict !== "PASS") {
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`EVALUATOR GATE ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
