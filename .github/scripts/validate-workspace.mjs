// 100% Node 26 ESM Workspace, Governance, Docs, Atomic Task, and Commit Validator.
// Replaces inherited Python/Bash validators for Vault Related Notes (plugin-extension + ts-node).
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { validateAllowlist } from "./secret-scan.mjs";
import { checkAgentLayout } from "./verify-fast.mjs";

const defaultRepoRoot = path.resolve(import.meta.dirname, "../..");

const CONVENTIONAL_COMMIT_RE =
  /^(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([a-z0-9._/-]+\))?!?: .{1,100}$/u;
const AUTOMATED_COMMIT_RE =
  /^(?:Merge (?:pull request|branch|remote-tracking branch) |Revert "|fixup! |squash! )/u;

const PRE_2027_MODEL_RE =
  /\b(?:gpt-5(?:\.\d)?|gpt-4(?:o|\.\d)?|claude-3(?:\.\d)?|opus-4(?:\.\d)?|sonnet-4(?:\.\d)?|haiku-4(?:\.\d)?|gemini-2(?:\.\d)?|gemini-1(?:\.\d)?)\b/iu;

const FOREIGN_RUNTIME_EXT_RE = /\.(?:py|sh|bash)$/iu;
const VALID_DOC_STATUSES = new Set([
  "draft",
  "in-review",
  "approved",
  "active",
  "published",
  "deprecated",
  "superseded",
  "archived",
  "retired",
  "resolved",
]);

const ATOMIC_TASK_REQUIRED_FIELDS = [
  "Status",
  "Risk Tier",
  "Depends On",
  "Design Ref",
  "Context Inputs",
  "Allowed Touch Paths",
  "Deterministic Verify Command",
  "Done Criteria",
];

const EXPECTED_LEAN_ROLES = [
  "code-reviewer",
  "frontend-engineer",
  "infra-devops",
  "qa-inspector",
  "researcher",
  "security-engineer",
];

export function validateCommitMessage(message, { allowAutomated = true } = {}) {
  const lines = String(message ?? "").split(/\r?\n/u);
  const firstLine = (
    lines.find((line) => {
      const trimmed = line.trim();
      return trimmed.length > 0 && !trimmed.startsWith("#");
    }) || ""
  ).trim();
  if (!firstLine) {
    return { ok: false, error: "Commit/PR subject must not be empty." };
  }
  if (
    CONVENTIONAL_COMMIT_RE.test(firstLine) ||
    (allowAutomated && AUTOMATED_COMMIT_RE.test(firstLine))
  ) {
    return { ok: true, error: "" };
  }
  return {
    ok: false,
    error: `Subject "${firstLine}" does not match Conventional Commits grammar (type(scope): summary).`,
  };
}

export function parseFrontmatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(markdown);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/u)) {
    const kv = /^([a-zA-Z0-9_-]+):\s*(.*)$/u.exec(line);
    if (kv) {
      fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/gu, "");
    }
  }
  return fields;
}

export function validateAtomicTasksMarkdown(markdown, filePath = "tasks.md") {
  const errors = [];
  for (const field of ATOMIC_TASK_REQUIRED_FIELDS) {
    const re = new RegExp(`(?:^|\\n)\\s*(?:[-*]\\s*)?(?:\\*\\*)?${field}(?:\\*\\*)?\\s*:`, "iu");
    if (!re.test(markdown)) {
      errors.push(`${filePath}: missing required atomic task field "${field}".`);
    }
  }
  if (/Allowed Touch Paths[^:\n]*:[^\n]*\*\*\/\*/iu.test(markdown)) {
    errors.push(`${filePath}: wildcard "**/*" is prohibited in Allowed Touch Paths.`);
  }
  return errors;
}

function isWithinRoot(rootDir, candidatePath) {
  const rel = path.relative(path.resolve(rootDir), path.resolve(candidatePath));
  return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

export function checkMarkdownLinks(rootDir, relPath, markdown) {
  const errors = [];
  const stripped = markdown.replace(/```[\s\S]*?```/gu, "").replace(/`[^`\n]+`/gu, "");
  const linkRe = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/gu;
  for (const match of stripped.matchAll(linkRe)) {
    const rawTarget = match[1].trim();
    if (
      !rawTarget ||
      rawTarget.startsWith("#") ||
      /^(?:https?:|mailto:|file:|obsidian:|data:)/iu.test(rawTarget)
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split("#")[0].split("?")[0];
    if (!cleanTarget) continue;
    if (cleanTarget.startsWith("/") || /^[a-z]:/iu.test(cleanTarget)) {
      errors.push(`${relPath}: absolute link target "${rawTarget}" is prohibited.`);
      continue;
    }
    const resolved = path.resolve(path.dirname(path.join(rootDir, relPath)), cleanTarget);
    if (!isWithinRoot(rootDir, resolved)) {
      errors.push(`${relPath}: relative link escapes repository root ("${rawTarget}").`);
      continue;
    }
    if (!existsSync(resolved)) {
      errors.push(`${relPath}: broken relative link "${rawTarget}".`);
    }
  }
  return errors;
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

export function validateWorkspace(rootDir = defaultRepoRoot) {
  const errors = [];
  const warnings = [];
  const tracked = listTrackedFiles(rootDir);

  // 1. 2B-R1 3-dir / 2-file layout + abolished legacy paths.
  const layout = checkAgentLayout(rootDir);
  if (!layout.ok) errors.push(...layout.violations);
  if (tracked.some((f) => f === "docs/02.architecture" || f.startsWith("docs/02.architecture/"))) {
    errors.push(
      "Abolished top-level docs/02.architecture/ must not exist (use docs/00.workspace/02.architecture/).",
    );
  }
  if (existsSync(path.join(rootDir, ".workspace"))) {
    errors.push(
      "Legacy .workspace/ directory still exists on disk (use .workspace-tmp/, .workspace-memory/, .workspace-sessions/).",
    );
  }

  // 2. Zero foreign Python/Bash runtime files.
  const foreignFiles = tracked.filter((f) => FOREIGN_RUNTIME_EXT_RE.test(f));
  if (foreignFiles.length > 0) {
    errors.push(
      `Found ${foreignFiles.length} foreign Python/Bash tracked file(s): ${foreignFiles.slice(0, 5).join(", ")}`,
    );
  }

  // 3. Required 2027.01.3 workspace-profile.yaml, routing, interaction-policy, allowlist, and role parity.
  const profilePath = path.join(rootDir, "workspace-profile.yaml");
  if (!existsSync(profilePath)) {
    errors.push("Missing required root workspace-profile.yaml (schema_version: 2027.01.3).");
  } else {
    const profileText = readFileSync(profilePath, "utf8");
    for (const needle of [
      'schema_version: "2027.01.3"',
      'role_purpose: "plugin-extension"',
      'cadence: "weekly"',
      "min_recurrence_threshold: 2",
      "stale_rule_prune_days: 30",
      "security_automerge: false",
    ]) {
      if (!profileText.includes(needle)) {
        errors.push(`workspace-profile.yaml missing required setting: ${needle}`);
      }
    }
  }

  const allow = validateAllowlist(rootDir);
  if (!allow.ok) errors.push(...allow.errors);

  const routingPath = path.join(rootDir, ".agents/config/harness-routing.json");
  if (!existsSync(routingPath)) {
    errors.push("Missing .agents/config/harness-routing.json.");
  } else {
    const routing = JSON.parse(readFileSync(routingPath, "utf8"));
    if (routing.schema_version !== "2027.01.3") {
      errors.push('.agents/config/harness-routing.json schema_version must be "2027.01.3".');
    }
    if (routing.bounded_stop_self_healing?.max_retries !== 2) {
      errors.push("harness-routing.json bounded_stop_self_healing.max_retries must be 2.");
    }
    if (routing.bounded_stop_self_healing?.failure_hash_halt !== true) {
      errors.push("harness-routing.json bounded_stop_self_healing.failure_hash_halt must be true.");
    }
  }

  const interactionPath = path.join(rootDir, ".agents/config/interaction-policy.json");
  if (!existsSync(interactionPath)) {
    errors.push("Missing required .agents/config/interaction-policy.json.");
  } else {
    const ip = JSON.parse(readFileSync(interactionPath, "utf8"));
    if (ip.max_questions_per_task !== null && ip.max_questions_per_task !== undefined) {
      errors.push(
        `interaction-policy.json still caps max_questions_per_task (${ip.max_questions_per_task}); must be unlimited (null).`,
      );
    }
  }

  const rolesPath = path.join(rootDir, ".agents/roles/role-projections.json");
  if (existsSync(rolesPath)) {
    const manifest = JSON.parse(readFileSync(rolesPath, "utf8"));
    const roleIds = (manifest.roles || []).map((r) => r.role_id).sort();
    if (JSON.stringify(roleIds) !== JSON.stringify(EXPECTED_LEAN_ROLES)) {
      errors.push(
        `Role manifest mismatch: expected lean 6 roles [${EXPECTED_LEAN_ROLES.join(", ")}], got [${roleIds.join(", ")}].`,
      );
    }
    for (const id of roleIds) {
      for (const reqFile of [
        `.agents/roles/${id}.md`,
        `.claude/agents/${id}.md`,
        `.codex/agents/${id}.toml`,
      ]) {
        if (!existsSync(path.join(rootDir, reqFile))) {
          errors.push(`Missing role adapter file: ${reqFile}`);
        }
      }
    }
  } else {
    errors.push("Missing .agents/roles/role-projections.json.");
  }

  // 4. Self-contained template-feedback skill check (0 references to repo-root scripts/ or tests/).
  const tfFiles = tracked.filter((f) => f.startsWith(".agents/skills/template-feedback/"));
  if (!tfFiles.some((f) => f.endsWith("template-feedback.mjs"))) {
    errors.push(
      "template-feedback skill must provide a native Node 26 ESM script (template-feedback.mjs).",
    );
  }
  for (const rel of tfFiles) {
    const full = path.join(rootDir, rel);
    if (!existsSync(full) || !lstatSync(full).isFile()) continue;
    const text = readFileSync(full, "utf8");
    if (
      /(?:\.\.\/){3,}(?:scripts|tests)\//u.test(text) ||
      /\b(?:scripts\/(?:harness|validation|lib)|tests\/template_contract)\//u.test(text)
    ) {
      errors.push(
        `template-feedback file ${rel} must not reference repository-root scripts/ or tests/.`,
      );
    }
  }

  // 5. Per-file Markdown, D2-A language, pre-2027 model purge, links, and atomic task checks.
  for (const rel of tracked) {
    const full = path.join(rootDir, rel);
    if (!existsSync(full) || !lstatSync(full).isFile()) continue;

    const isAuditOrArchive =
      rel.startsWith("docs/90.references/02.audits/") || rel.startsWith("docs/98.archive/");
    const isTextCodeOrDoc = /\.(?:md|json|yaml|yml|toml|mjs|ts)$/iu.test(rel);
    if (!isTextCodeOrDoc) continue;
    const text = readFileSync(full, "utf8");

    if (!isAuditOrArchive && rel !== ".github/scripts/validate-workspace.mjs") {
      if (PRE_2027_MODEL_RE.test(text)) {
        errors.push(`Pre-2027 model identifier found in ${rel}.`);
      }
    }

    // D2-A: Pure English inside .agents/**, .claude/**, .codex/** (no Hangul prose).
    if (
      (rel.startsWith(".agents/") || rel.startsWith(".claude/") || rel.startsWith(".codex/")) &&
      !rel.startsWith(".agents/local/evaluations/") &&
      /[가-힣]/u.test(text)
    ) {
      errors.push(
        `D2-A violation: Korean Hangul found in AI surface ${rel} (must be pure English).`,
      );
    }

    if (!rel.endsWith(".md")) continue;

    // Archive docs: 4-field minimal frontmatter only (exempt from link/lint rules per R2).
    if (rel.startsWith("docs/98.archive/")) {
      const fm = parseFrontmatter(text);
      if (!fm || !fm.title || !fm.status) {
        errors.push(`Archived doc ${rel} missing minimal frontmatter (title/status).`);
      }
      continue;
    }

    // Stage 00 policies (non-README): Korean-first check (D2-A).
    if (rel.startsWith("docs/00.workspace/") && !rel.endsWith("/README.md")) {
      const bodyWithoutContract = text.replace(/## 내용 계약|### 본문과 규칙/gu, "");
      const koCount = (bodyWithoutContract.match(/[가-힣]/gu) || []).length;
      if (koCount < 40) {
        errors.push(
          `D2-A violation: Stage 00 policy ${rel} lacks Korean prose (found ${koCount} Hangul chars).`,
        );
      }
    }

    // Required frontmatter check for docs/** (excluding templates and thin folder AGENTS.md/CLAUDE.md routers).
    const baseName = path.basename(rel);
    if (
      rel.startsWith("docs/") &&
      !rel.startsWith("docs/99.templates/02.templates/") &&
      baseName !== "AGENTS.md" &&
      baseName !== "CLAUDE.md"
    ) {
      const fm = parseFrontmatter(text);
      if (!fm) {
        errors.push(`${rel}: missing required YAML frontmatter.`);
      } else {
        for (const reqKey of ["title", "version", "status", "owner", "updated"]) {
          if (!fm[reqKey]) errors.push(`${rel}: frontmatter missing "${reqKey}".`);
        }
        if (fm.status && !VALID_DOC_STATUSES.has(fm.status)) {
          errors.push(`${rel}: invalid frontmatter status "${fm.status}".`);
        }
      }
    }

    // Atomic tasks.md 8-field linter.
    if (
      rel === "docs/99.templates/02.templates/03.specs/task.template.md" ||
      /^docs\/03\.specs\/.*\/tasks\.md$/u.test(rel)
    ) {
      errors.push(...validateAtomicTasksMarkdown(text, rel));
    }

    // Relative link resolution & repo-root confinement (skip templates with placeholder paths).
    if (!rel.startsWith("docs/99.templates/02.templates/")) {
      errors.push(...checkMarkdownLinks(rootDir, rel, text));
    }
  }

  return { ok: errors.length === 0, errors, warnings, scannedTracked: tracked.length };
}

function main(argv) {
  if (argv[0] === "--commit-msg") {
    const file = argv[1];
    if (!file || file.startsWith("-") || !existsSync(file)) {
      process.stderr.write("COMMIT MSG ERROR: commit message file path required.\n");
      process.exitCode = 2;
      return;
    }
    const check = validateCommitMessage(readFileSync(file, "utf8"), { allowAutomated: true });
    if (!check.ok) {
      process.stderr.write(`COMMIT MSG FAILED: ${check.error}\n`);
      process.exitCode = 2;
      return;
    }
    process.stdout.write("COMMIT MSG PASSED\n");
    return;
  }

  if (argv[0] === "--pr-title") {
    const title = argv[1] || "";
    const check = validateCommitMessage(title, { allowAutomated: false });
    if (!check.ok) {
      process.stderr.write(`PR TITLE FAILED: ${check.error}\n`);
      process.exitCode = 2;
      return;
    }
    process.stdout.write("PR TITLE PASSED\n");
    return;
  }

  let rootDir = defaultRepoRoot;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--root requires an explicit directory path.");
      }
      rootDir = path.resolve(next);
      i += 1;
    } else {
      throw new Error(
        `Unknown flag "${arg}". Supported: --root <dir>, --commit-msg <file>, --pr-title <title>.`,
      );
    }
  }
  if (!existsSync(rootDir) || !lstatSync(rootDir).isDirectory()) {
    throw new Error(`Target root does not exist or is not a directory: ${rootDir}`);
  }

  const report = validateWorkspace(rootDir);
  if (!report.ok) {
    process.stderr.write(`WORKSPACE VALIDATION FAILED (${report.errors.length} error(s)):\n`);
    for (const err of report.errors) {
      process.stderr.write(`  - ${err}\n`);
    }
    process.exitCode = 2;
    return;
  }
  process.stdout.write(
    `WORKSPACE VALIDATION PASSED: ${report.scannedTracked} tracked files verified (0 errors).\n`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`WORKSPACE VALIDATION ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
