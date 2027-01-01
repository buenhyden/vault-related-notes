// PR review triage helper: computes PR size label (excluding lockfiles) and
// detects high-risk review surfaces using GitHub REST API only (never executes
// untrusted PR head code). The two lists below are the only copy of the
// high-risk paths: permissions, secrets, CI trust, release and approval or review
// procedure. A change of validator behavior is `medium` (Quality Standards §4).
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const SIZE_LABELS = ["size/XS", "size/S", "size/M", "size/L", "size/XL"];
export const HIGH_RISK_LABEL = "review/high-risk";

const SIZE_IGNORED_FILES = new Set(["package-lock.json"]);

const HIGH_RISK_EXACT = new Set([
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
  ".github/SECURITY.md",
  ".github/zizmor.yml",
  ".github/actionlint.yaml",
  ".github/CODEOWNERS",
]);

const HIGH_RISK_PREFIXES = [
  ".agents/governance/",
  ".agents/roles/",
  ".agents/skills/",
  ".agents/rules/",
  ".agents/agents/",
  ".agents/config/",
  ".claude/",
  ".codex/",
  "docs/00.workspace/03.process/",
  "docs/00.workspace/04.quality/",
  "docs/99.templates/",
  ".github/workflows/",
  ".github/checks/",
  ".github/scripts/",
  "scripts/harness/",
];

export function classifySize(effectiveLines) {
  if (effectiveLines <= 50) return "size/XS";
  if (effectiveLines <= 150) return "size/S";
  if (effectiveLines <= 400) return "size/M";
  if (effectiveLines <= 800) return "size/L";
  return "size/XL";
}

export function isHighRiskPath(filename) {
  if (HIGH_RISK_EXACT.has(filename)) return true;
  return HIGH_RISK_PREFIXES.some((prefix) => filename.startsWith(prefix));
}

export function analyzePullRequestFiles(files) {
  let effectiveLines = 0;
  let ignoredLines = 0;
  const highRiskFiles = new Set();

  for (const file of files) {
    const filename = String(file.filename || "");
    const previous = String(file.previous_filename || "");
    const changes = Number(file.additions || 0) + Number(file.deletions || 0);
    if (SIZE_IGNORED_FILES.has(filename)) ignoredLines += changes;
    else effectiveLines += changes;
    if (isHighRiskPath(filename)) highRiskFiles.add(filename);
    if (previous && isHighRiskPath(previous)) highRiskFiles.add(previous);
  }

  return {
    fileCount: files.length,
    effectiveLines,
    ignoredLines,
    sizeLabel: classifySize(effectiveLines),
    highRiskFiles: [...highRiskFiles].sort(),
  };
}

export function renderSummary(analysis) {
  const lines = [
    "### PR Review Triage Summary",
    "",
    `- **Changed files**: ${analysis.fileCount}`,
    `- **Effective diff lines** (excluding lockfiles): ${analysis.effectiveLines} (\`${analysis.sizeLabel}\`)`,
  ];
  if (analysis.ignoredLines > 0) {
    lines.push(`- **Lockfile lines excluded from size**: ${analysis.ignoredLines}`);
  }
  if (analysis.effectiveLines > 400) {
    lines.push(
      "- **Size advisory**: Diff exceeds recommended 400-line review budget; verify whether the PR can be split or document why it must stay atomic.",
    );
  }
  if (analysis.highRiskFiles.length > 0) {
    lines.push(
      `- **Review risk**: \`high\` (\`${HIGH_RISK_LABEL}\`) — touched ${analysis.highRiskFiles.map((f) => `\`${f}\``).join(", ")}`,
    );
    lines.push(
      "- **Required focus**: Security invariants (read-only Wiki token, SecretStorage-only credentials, CI trust boundary, permissions) and independent read-only review or direct sole-owner review (`sole_owner_review=direct; model_inference=none`).",
    );
  } else {
    lines.push(
      "- **Review risk**: No high-risk surface automatically triggered; confirm whether `low`, `medium`, or `high` applies per Quality Standards §4.",
    );
  }
  return `${lines.join("\n")}\n`;
}

async function githubRequest(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "x-github-api-version": "2022-11-28",
      ...(options.body ? { "content-type": "application/json" } : {}),
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `GitHub API ${options.method || "GET"} ${url} failed (${response.status}): ${body.slice(0, 200)}`,
    );
  }
  return response.status === 204 ? null : response.json();
}

async function listAllPullRequestFiles(apiBase, repo, prNumber, token) {
  const files = [];
  for (let page = 1; page <= 30; page++) {
    const batch = await githubRequest(
      `${apiBase}/repos/${repo}/pulls/${prNumber}/files?per_page=100&page=${page}`,
      token,
    );
    files.push(...batch);
    if (batch.length < 100) break;
  }
  return files;
}

async function run() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  const prNumber = process.env.PR_NUMBER;
  const apiBase = process.env.GITHUB_API_URL || "https://api.github.com";

  if (!token || !repo || !prNumber) {
    throw new Error("GH_TOKEN, GITHUB_REPOSITORY, and PR_NUMBER are required.");
  }

  const [files, issue] = await Promise.all([
    listAllPullRequestFiles(apiBase, repo, prNumber, token),
    githubRequest(`${apiBase}/repos/${repo}/issues/${prNumber}`, token),
  ]);

  const analysis = analyzePullRequestFiles(files);
  const currentLabels = new Set((issue.labels || []).map((label) => label.name));
  const managed = new Set([...SIZE_LABELS, HIGH_RISK_LABEL]);
  const desired = new Set([
    analysis.sizeLabel,
    ...(analysis.highRiskFiles.length > 0 ? [HIGH_RISK_LABEL] : []),
  ]);

  const toAdd = [...desired].filter((label) => !currentLabels.has(label));
  const toRemove = [...managed].filter((label) => currentLabels.has(label) && !desired.has(label));

  if (toAdd.length > 0) {
    await githubRequest(`${apiBase}/repos/${repo}/issues/${prNumber}/labels`, token, {
      method: "POST",
      body: JSON.stringify({ labels: toAdd }),
    });
  }
  for (const label of toRemove) {
    await githubRequest(
      `${apiBase}/repos/${repo}/issues/${prNumber}/labels/${encodeURIComponent(label)}`,
      token,
      { method: "DELETE" },
    );
  }

  const summary = renderSummary(analysis);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`, "utf8");
  }
  process.stdout.write(summary);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
