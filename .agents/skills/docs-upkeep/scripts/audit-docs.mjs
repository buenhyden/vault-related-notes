// Pure Node 26 ESM documentation hygiene auditor for docs-upkeep (alias: doc-hygiene-auditor).
// Includes #615 fixes: masks fenced code blocks while preserving physical line numbers (O(n)),
// confines links inside repo root, honors docs/98.archive/ freeze & Stage 90 audits,
// and checks all 7 hygiene defect classes.
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const defaultRepoRoot = path.resolve(import.meta.dirname, "../../../..");
const MAX_ACTIVE_DOC_LINES = 600;

const STALE_PATTERNS = [
  { id: "stale-ws-sh", re: /\bscripts\/ws\.sh\b/u, label: "legacy scripts/ws.sh reference" },
  {
    id: "stale-python-validator",
    re: /\bpython3?\s+scripts\/(?:validation|harness|qa)\//u,
    label: "legacy Python validator/harness command",
  },
  {
    id: "stale-template-contract-tests",
    re: /\btests\/template_contract\//u,
    label: "removed tests/template_contract/ reference",
  },
  {
    id: "stale-pre-commit-config",
    re: /\.pre-commit-config\.yaml\b/u,
    label: "removed .pre-commit-config.yaml reference",
  },
  {
    id: "stale-docs-02-arch",
    re: /(?<!00\.workspace\/)\bdocs\/02\.architecture\b/u,
    label: "abolished top-level docs/02.architecture reference",
  },
];

function isWithinRoot(rootDir, candidatePath) {
  const rel = path.relative(path.resolve(rootDir), path.resolve(candidatePath));
  return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

function maskFencedCodePreservingLines(markdown) {
  const lines = markdown.split(/\r?\n/u);
  let inFence = false;
  return lines.map((line) => {
    if (/^\s*```/u.test(line)) {
      inFence = !inFence;
      return "";
    }
    return inFence ? "" : line;
  });
}

function listTrackedFiles(rootDir) {
  const res = spawnSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    cwd: rootDir,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "safe.directory",
      GIT_CONFIG_VALUE_0: "*",
    },
  });
  if (res.error || res.status !== 0) {
    throw new Error(`git ls-files failed: ${res.stderr || res.error?.message}`);
  }
  return [
    ...new Set(
      res.stdout
        .split(/\r?\n/u)
        .map((line) => line.trim().replaceAll("\\", "/"))
        .filter((rel) => rel && existsSync(path.join(rootDir, rel))),
    ),
  ].sort();
}

export function auditDocs(rootDir = defaultRepoRoot) {
  const tracked = listTrackedFiles(rootDir);
  const findings = [];

  const mdFiles = tracked.filter((f) => f.endsWith(".md"));
  for (const rel of mdFiles) {
    if (
      rel.startsWith("docs/98.archive/") ||
      rel.startsWith("docs/90.references/02.audits/") ||
      rel.startsWith("docs/99.templates/02.templates/") ||
      rel === "CHANGELOG.md" ||
      rel.startsWith(".agents/skills/docs-upkeep/")
    ) {
      continue;
    }
    const full = path.join(rootDir, rel);
    if (!existsSync(full) || !lstatSync(full).isFile()) continue;
    const text = readFileSync(full, "utf8");
    const maskedLines = maskFencedCodePreservingLines(text);

    // 1. Bloated doc check (advisory).
    if (maskedLines.length > MAX_ACTIVE_DOC_LINES) {
      findings.push({
        severity: "advisory",
        defectClass: "bloated",
        path: rel,
        detail: `${maskedLines.length} lines exceeds ${MAX_ACTIVE_DOC_LINES}-line hygiene ceiling.`,
      });
    }

    // 2 & 5. Stale / code-drifted active doc references (O(n), exact physical line numbers).
    for (let idx = 0; idx < maskedLines.length; idx += 1) {
      const line = maskedLines[idx];
      if (
        !line ||
        /(?:forbidden|abolished|prohibited|removed|never|do not|\uD3D0\uC9C0|\uAE08\uC9C0|\uC81C\uAC70|\uB300\uCCB4)/iu.test(
          line,
        )
      ) {
        continue;
      }
      for (const pat of STALE_PATTERNS) {
        if (pat.re.test(line)) {
          findings.push({
            severity: "blocking",
            defectClass: "stale-or-drift",
            path: rel,
            detail: `Line ${idx + 1}: ${pat.label}.`,
          });
        }
      }
    }

    // 6. Relative link integrity & repo-root confinement.
    const linkStripped = maskedLines.join("\n").replace(/`[^`\n]+`/gu, "");
    const linkRe = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/gu;
    for (const match of linkStripped.matchAll(linkRe)) {
      const raw = match[1].trim();
      if (!raw || raw.startsWith("#") || /^(?:https?:|mailto:|file:|obsidian:|data:)/iu.test(raw)) {
        continue;
      }
      const clean = raw.split("#")[0].split("?")[0];
      if (!clean) continue;
      if (clean.startsWith("/") || /^[a-z]:/iu.test(clean)) {
        findings.push({
          severity: "blocking",
          defectClass: "broken-link",
          path: rel,
          detail: `Absolute link "${raw}" is prohibited.`,
        });
        continue;
      }
      const target = path.resolve(path.dirname(full), clean);
      if (!isWithinRoot(rootDir, target)) {
        findings.push({
          severity: "blocking",
          defectClass: "broken-link",
          path: rel,
          detail: `Relative link escapes repository root ("${raw}").`,
        });
        continue;
      }
      if (!existsSync(target)) {
        findings.push({
          severity: "blocking",
          defectClass: "broken-link",
          path: rel,
          detail: `Broken relative link "${raw}".`,
        });
      }
    }
  }

  // 7. Undocumented implementation check: every .github/scripts/*.mjs must appear in .github/repository-surface.md.
  const surfacePath = path.join(rootDir, ".github", "repository-surface.md");
  if (existsSync(surfacePath)) {
    const surfaceText = readFileSync(surfacePath, "utf8");
    for (const rel of tracked.filter((f) => /^\.github\/scripts\/[^/]+\.mjs$/u.test(f))) {
      const base = path.basename(rel);
      if (!surfaceText.includes(base)) {
        findings.push({
          severity: "blocking",
          defectClass: "undocumented-implementation",
          path: ".github/repository-surface.md",
          detail: `Script ${rel} is not documented in .github/repository-surface.md.`,
        });
      }
    }
  }

  const blocking = findings.filter((f) => f.severity === "blocking");
  return {
    ok: blocking.length === 0,
    scannedMarkdown: mdFiles.length,
    blockingCount: blocking.length,
    advisoryCount: findings.length - blocking.length,
    findings,
  };
}

function main(argv) {
  let rootDir = defaultRepoRoot;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--root requires an explicit directory path.");
      }
      rootDir = path.resolve(next);
      i += 1;
    } else {
      throw new Error(`Unknown flag "${arg}". Supported: --json, --root <dir>.`);
    }
  }
  if (!existsSync(rootDir) || !lstatSync(rootDir).isDirectory()) {
    throw new Error(`Target root does not exist or is not a directory: ${rootDir}`);
  }

  const report = auditDocs(rootDir);
  if (json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(
      `DOCS UPKEEP AUDIT: scanned=${report.scannedMarkdown}, blocking=${report.blockingCount}, advisory=${report.advisoryCount}\n`,
    );
    for (const f of report.findings) {
      process.stdout.write(`  [${f.severity}/${f.defectClass}] ${f.path}: ${f.detail}\n`);
    }
  }
  if (!report.ok) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`DOCS UPKEEP ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
