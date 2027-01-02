// High-Autonomy 3-tier action classifier (auto-allow / require-approval / hard-deny)
// and 4-gate Guarded Autonomous Merge evaluator (Node 26 ESM).
import path from "node:path";
import { pathToFileURL } from "node:url";

const WINDOWS_DRIVE_RE = /^[a-z]:\//iu;
const SECRET_FILE_RE =
  /(?:^|\/)(?:\.env(?:\.(?!example$|template$)[^/]+)?(?:\/|$)|secrets(?:\/|$)|[^/]*credentials[^/]*(?:\/|$)|[^/]+\.(?:pem|key)$)/iu;
const HOME_CREDENTIAL_RE =
  /(?:^|\/)(?:\.ssh|\.aws|\.config\/gh\/hosts\.yml|\.codex\/auth\.json)(?:\/|$)/iu;
const SQL_DESTRUCTIVE_RE = /\bDROP\s+(?:TABLE|DATABASE)\b|\bTRUNCATE\s+TABLE\b/iu;

const GUARDRAIL_FILES_LOWER = new Set([
  ".oxlintrc.json",
  ".gitleaks.toml",
  ".gitleaksignore",
  ".pre-commit-config.yaml",
  "workspace-profile.yaml",
  ".agents/config/secret-scan-allowlist.json",
  ".agents/config/harness-routing.json",
  ".claude/settings.json",
  ".codex/hooks.json",
  ".agents/hooks.json",
  ".github/codeowners",
  ".github/zizmor.yml",
  ".github/scripts/verify-fast.mjs",
  ".github/scripts/guarded-merge-check.mjs",
  ".github/scripts/check-coverage-local.mjs",
  ".github/scripts/check-diff-coverage.mjs",
  ".github/scripts/secret-scan.mjs",
  ".github/scripts/evaluator-gate.mjs",
  ".github/scripts/hook-runtime.mjs",
  ".github/scripts/validate-workspace.mjs",
  "docs/00.workspace/04.quality/0001-approval-boundaries.md",
]);

const GUARDRAIL_PREFIXES_LOWER = [
  ".githooks/",
  ".claude/hooks/",
  "scripts/harness/",
  ".github/workflows/",
];

const ROUTINE_ACTIONS = new Set([
  "read",
  "edit",
  "delete",
  "shell",
  "git",
  "test",
  "lint",
  "build",
  "pr",
  "review",
]);
const APPROVAL_ACTIONS = new Set(["production-deploy", "external-send", "release-tag"]);
const PROTECTED_BRANCH_RE =
  /^(?:refs\/heads\/|refs\/remotes\/[^/]+\/|heads\/|origin\/)?(?:main|dev)$/iu;
const MAX_AUTONOMOUS_DELETE_FILES = 10;

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizePath(raw) {
  const cleaned = String(raw ?? "")
    .trim()
    .replaceAll("\\", "/");
  if (!cleaned) return "";
  const hasWindowsDrive = WINDOWS_DRIVE_RE.test(cleaned);
  let normalized = path.posix.normalize(cleaned);
  if (normalized.length > 1 && normalized.endsWith("/")) {
    normalized = normalized.replace(/\/+$/u, "");
  }
  if (!hasWindowsDrive) {
    normalized = normalized.replace(/^(?:\.\/)+/u, "");
  }
  return normalized;
}

function isEscapingOrAbsolute(p) {
  return p === ".." || p.startsWith("../") || p.startsWith("/") || WINDOWS_DRIVE_RE.test(p);
}

function isTempPath(p) {
  if (!p || isEscapingOrAbsolute(p)) return false;
  const lower = p.toLowerCase();
  return lower === ".workspace-tmp" || lower.startsWith(".workspace-tmp/");
}

function isGuardrailPath(p) {
  if (!p || isEscapingOrAbsolute(p)) return false;
  const lower = p.toLowerCase();
  if (GUARDRAIL_FILES_LOWER.has(lower)) return true;
  return GUARDRAIL_PREFIXES_LOWER.some(
    (prefix) => lower === prefix.slice(0, -1) || lower.startsWith(prefix),
  );
}

function isSecretPath(p) {
  if (!p) return false;
  return SECRET_FILE_RE.test(p) || HOME_CREDENTIAL_RE.test(p);
}

function pathWithinAllowed(filePath, allowedTouchPaths) {
  if (!filePath || isEscapingOrAbsolute(filePath)) return false;
  if (!Array.isArray(allowedTouchPaths) || allowedTouchPaths.length === 0) return false;
  const targetLower = filePath.toLowerCase();
  return allowedTouchPaths.some((raw) => {
    const stripped = String(raw ?? "")
      .trim()
      .replaceAll("\\", "/")
      .replace(/\/\*+$/u, "");
    const allowed = normalizePath(stripped);
    if (
      !allowed ||
      allowed === "." ||
      allowed === "*" ||
      allowed === "**" ||
      isEscapingOrAbsolute(allowed)
    ) {
      return false;
    }
    const allowedLower = allowed.toLowerCase();
    return targetLower === allowedLower || targetLower.startsWith(`${allowedLower}/`);
  });
}

function splitShellSubcommands(command) {
  const segments = [];
  let current = "";
  let quote = null;
  let escape = false;
  for (let i = 0; i < command.length; i += 1) {
    const ch = command[i];
    if (escape) {
      current += ch;
      escape = false;
      continue;
    }
    if (ch === "\\" && quote === '"') {
      escape = true;
      current += ch;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      current += ch;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === ";" || ch === "\n") {
      if (current.trim()) segments.push(current.trim());
      current = "";
      continue;
    }
    if ((ch === "&" && command[i + 1] === "&") || (ch === "|" && command[i + 1] === "|")) {
      if (current.trim()) segments.push(current.trim());
      current = "";
      i += 1;
      continue;
    }
    if (ch === "|") {
      if (current.trim()) segments.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) segments.push(current.trim());
  return segments;
}

function tokenizeSegment(segment) {
  const tokens = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < segment.length; i += 1) {
    const ch = segment[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (/\s/u.test(ch)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    current += ch;
  }
  if (current) tokens.push(current);
  return tokens;
}

function isSecretCommandToken(token) {
  const candidates = [token];
  const eqIdx = token.indexOf("=");
  if (eqIdx > 0 && eqIdx < token.length - 1) {
    candidates.push(token.slice(eqIdx + 1));
  }
  for (const raw of candidates) {
    const cleaned = raw.replaceAll("\\", "/").replace(/^["']|["']$/gu, "");
    if (!cleaned) continue;
    const normalized = normalizePath(cleaned);
    if (isSecretPath(cleaned) || isSecretPath(normalized)) {
      return true;
    }
  }
  return false;
}

function isDangerousDeleteTarget(rawTarget) {
  const cleaned = String(rawTarget ?? "")
    .trim()
    .replaceAll("\\", "/");
  if (!cleaned) return false;
  if (
    cleaned === "/" ||
    cleaned === "." ||
    cleaned === "./" ||
    cleaned === ".." ||
    cleaned === "../" ||
    cleaned === "~" ||
    cleaned.startsWith("~/") ||
    cleaned === "*" ||
    cleaned.startsWith("/*") ||
    cleaned.endsWith("/*")
  ) {
    return true;
  }
  const normalized = normalizePath(cleaned);
  if (
    normalized === "/" ||
    normalized === "." ||
    normalized === ".." ||
    normalized.startsWith("../") ||
    normalized === ".git" ||
    normalized.startsWith(".git/") ||
    /(?:^|\/)\.git(?:\/|$)/iu.test(normalized)
  ) {
    return true;
  }
  if (WINDOWS_DRIVE_RE.test(normalized) && normalized.split("/").length <= 2) {
    return true;
  }
  return false;
}

function inspectGitSubcommand(tokens) {
  // Skip git global options (e.g., `git -C repo`, `git -c k=v`, `git --no-pager`).
  let idx = 1;
  while (idx < tokens.length && tokens[idx].startsWith("-")) {
    const flag = tokens[idx];
    if (flag === "-C" || flag === "-c" || flag === "--git-dir" || flag === "--work-tree") {
      idx += 2;
      continue;
    }
    idx += 1;
  }
  const sub = (tokens[idx] || "").toLowerCase();
  const rest = tokens.slice(idx + 1);

  if (sub === "push") {
    const positionals = [];
    let hasDeleteFlag = false;
    let hasRepoFlag = false;
    for (let i = 0; i < rest.length; i += 1) {
      const arg = rest[i];
      if (arg === "--") {
        positionals.push(...rest.slice(i + 1));
        break;
      }
      if (
        arg === "--force" ||
        arg === "--force-with-lease" ||
        arg.startsWith("--force-with-lease=") ||
        arg === "--force-if-includes" ||
        arg === "--no-verify" ||
        arg === "--all" ||
        arg === "--branches" ||
        arg === "--mirror" ||
        (/^-[A-Za-z]+$/u.test(arg) && arg.includes("f"))
      ) {
        return {
          decision: "hard-deny",
          reason: `Prohibited git push flag "${arg}" (force, hook-bypass, or bulk ref push).`,
          remediation:
            "Push a single feature branch without --force, --no-verify, --all, or --mirror.",
        };
      }
      if (arg === "--delete" || arg === "-d") {
        hasDeleteFlag = true;
        continue;
      }
      if (arg === "--repo") {
        hasRepoFlag = true;
        i += 1;
        continue;
      }
      if (arg.startsWith("--repo=")) {
        hasRepoFlag = true;
        continue;
      }
      if (arg === "-o" || arg === "--push-option") {
        i += 1;
        continue;
      }
      if (arg.startsWith("-")) continue;
      positionals.push(arg);
    }

    const refspecs = hasRepoFlag ? positionals : positionals.slice(1);
    let hasRemoteBranchDelete = hasDeleteFlag;
    for (const ref of refspecs) {
      if (ref === ":") {
        return {
          decision: "hard-deny",
          reason: 'Matching-refs push refspec ":" can update protected branches and is prohibited.',
          remediation: "Specify an explicit feature branch refspec instead of ':'.",
        };
      }
      if (ref.startsWith("+")) {
        return {
          decision: "hard-deny",
          reason: `Force refspec "${ref}" is prohibited.`,
          remediation: "Remove the leading '+' force prefix and push cleanly to a feature branch.",
        };
      }
      if (ref.startsWith(":")) {
        hasRemoteBranchDelete = true;
        const target = ref.slice(1);
        if (PROTECTED_BRANCH_RE.test(target)) {
          return {
            decision: "hard-deny",
            reason: `Deleting protected branch via refspec "${ref}" is prohibited.`,
            remediation: "Protected branches main and dev cannot be deleted.",
          };
        }
        continue;
      }
      const colonIdx = ref.indexOf(":");
      const target = colonIdx >= 0 ? ref.slice(colonIdx + 1) : ref;
      if (PROTECTED_BRANCH_RE.test(target)) {
        return {
          decision: "hard-deny",
          reason: `Direct push or deletion targeting protected branch "${target}" is prohibited.`,
          remediation: "Push to a feature branch and merge via a verified PR.",
        };
      }
    }
    if (hasRemoteBranchDelete) {
      return {
        decision: "require-approval",
        reason: "Deleting a remote branch requires explicit user approval.",
        remediation: "Pause execution (Hold) and confirm remote branch deletion with the user.",
      };
    }
  }

  if (sub === "commit") {
    const COMMIT_VALUE_FLAGS = new Set([
      "-m",
      "-F",
      "-C",
      "-c",
      "--message",
      "--file",
      "--reuse-message",
      "--reedit-message",
      "--author",
      "--date",
      "--cleanup",
      "--pathspec-from-file",
    ]);
    for (let i = 0; i < rest.length; i += 1) {
      const arg = rest[i];
      if (arg === "--") break;
      if (arg === "--no-verify" || (/^-[A-Za-z]+$/u.test(arg) && arg.includes("n"))) {
        return {
          decision: "hard-deny",
          reason: `Hook bypass flag "${arg}" on git commit is unconditionally prohibited.`,
          remediation: "Fix the failing hook or validator instead of bypassing pre-commit hooks.",
        };
      }
      if (COMMIT_VALUE_FLAGS.has(arg)) {
        i += 1;
      }
    }
  }

  if (sub === "reset" && rest.includes("--hard")) {
    const targetsProtected = rest.some(
      (arg) => !arg.startsWith("-") && PROTECTED_BRANCH_RE.test(arg),
    );
    if (targetsProtected) {
      return {
        decision: "hard-deny",
        reason: "Hard-resetting to a protected branch ref (main/dev) is prohibited.",
        remediation: "Use a dedicated feature worktree without hard-resetting protected refs.",
      };
    }
    return {
      decision: "require-approval",
      reason: "git reset --hard discards uncommitted work and requires explicit approval (R12).",
      remediation:
        "Pause execution (Hold) and obtain user approval before running git reset --hard.",
    };
  }

  if (sub === "clean") {
    return {
      decision: "require-approval",
      reason:
        "git clean removes untracked files irreversibly and requires explicit approval (R12).",
      remediation: "Pause execution (Hold) and obtain user approval before running git clean.",
    };
  }

  if (
    sub === "remote" &&
    rest.some((arg) => ["set-url", "add", "remove", "rm", "rename"].includes(arg.toLowerCase()))
  ) {
    return {
      decision: "require-approval",
      reason: "Mutating git remote configuration requires explicit user approval (R12).",
      remediation: "Pause execution (Hold) and confirm git remote changes with the user.",
    };
  }

  if (sub === "tag") {
    return {
      decision: "require-approval",
      reason: "Creating or modifying git release tags requires explicit user approval.",
      remediation: "Pause execution (Hold) and obtain user approval before tagging a release.",
    };
  }

  return null;
}

function inspectShellSegment(segment) {
  if (SQL_DESTRUCTIVE_RE.test(segment)) {
    return {
      decision: "hard-deny",
      reason: "Destructive SQL DDL (DROP TABLE/DATABASE or TRUNCATE TABLE) is prohibited.",
      remediation: "Use reviewed, backed-up migrations instead of destructive DDL.",
    };
  }

  const tokens = tokenizeSegment(segment);
  if (tokens.length === 0) return null;

  for (const tok of tokens) {
    if (isSecretCommandToken(tok)) {
      return {
        decision: "hard-deny",
        reason: `Command references a prohibited secret or credential path ("${tok}").`,
        remediation:
          "Never read, print, or transmit .env*, secrets/, .ssh/, .aws/, *.pem, *.key, or credentials via shell.",
      };
    }
  }

  const cmd = path.posix
    .basename(tokens[0].replaceAll("\\", "/"))
    .toLowerCase()
    .replace(/\.(?:exe|cmd|bat)$/u, "");

  if (cmd === "git") {
    return inspectGitSubcommand(tokens);
  }

  if (cmd === "gh") {
    const ghPositionals = [];
    let hasAdminFlag = false;
    for (let i = 1; i < tokens.length; i += 1) {
      const arg = tokens[i];
      if (arg === "--admin" || arg.startsWith("--admin=")) {
        hasAdminFlag = true;
        continue;
      }
      if (arg === "-R" || arg === "--repo" || arg === "--hostname") {
        i += 1;
        continue;
      }
      if (arg.startsWith("-")) continue;
      ghPositionals.push(arg.toLowerCase());
    }
    const sub1 = ghPositionals[0] || "";
    const sub2 = ghPositionals[1] || "";
    if (sub1 === "pr" && sub2 === "merge" && hasAdminFlag) {
      return {
        decision: "hard-deny",
        reason: "gh pr merge --admin bypasses required branch protection and is prohibited.",
        remediation: "Satisfy all 4 guarded-merge gates and merge without --admin.",
      };
    }
    if (sub1 === "release" || (sub1 === "repo" && ["edit", "delete", "archive"].includes(sub2))) {
      return {
        decision: "require-approval",
        reason: `gh ${sub1} ${sub2} mutates repository or release state and requires approval (R12).`,
        remediation: "Pause execution (Hold) and obtain explicit user approval.",
      };
    }
  }

  if (cmd === "rm") {
    let recursive = false;
    let force = false;
    let afterDoubleDash = false;
    const targets = [];
    for (const arg of tokens.slice(1)) {
      if (!afterDoubleDash && arg === "--") {
        afterDoubleDash = true;
        continue;
      }
      if (!afterDoubleDash && arg.startsWith("-")) {
        if (arg === "--recursive" || (/^-[A-Za-z]+$/u.test(arg) && /[rR]/u.test(arg))) {
          recursive = true;
        }
        if (arg === "--force" || (/^-[A-Za-z]+$/u.test(arg) && /f/u.test(arg))) {
          force = true;
        }
        continue;
      }
      targets.push(arg);
    }
    if (recursive && force && targets.some(isDangerousDeleteTarget)) {
      return {
        decision: "hard-deny",
        reason:
          "Destructive recursive rm targeting root, current dir, wildcard, or .git is prohibited.",
        remediation: "Restrict cleanup strictly to .workspace-tmp/ or scoped git rm targets.",
      };
    }
  }

  if (cmd === "remove-item") {
    let recursive = false;
    let force = false;
    const targets = [];
    const rest = tokens.slice(1);
    for (let i = 0; i < rest.length; i += 1) {
      const lower = rest[i].toLowerCase();
      if (lower === "-recurse") {
        recursive = true;
        continue;
      }
      if (lower === "-force") {
        force = true;
        continue;
      }
      if (lower === "-path" || lower === "-literalpath") {
        if (rest[i + 1]) targets.push(rest[i + 1]);
        i += 1;
        continue;
      }
      if (lower.startsWith("-")) continue;
      targets.push(rest[i]);
    }
    if (recursive && force && targets.some(isDangerousDeleteTarget)) {
      return {
        decision: "hard-deny",
        reason:
          "Destructive Remove-Item -Recurse -Force targeting root, wildcard, or .git is prohibited.",
        remediation: "Restrict cleanup strictly to .workspace-tmp/ or scoped git rm targets.",
      };
    }
  }

  if (
    (cmd === "kubectl" && (tokens[1] || "").toLowerCase() === "apply") ||
    (cmd === "docker" &&
      (tokens[1] || "").toLowerCase() === "compose" &&
      (tokens[2] || "").toLowerCase() === "up" &&
      tokens.includes("-d"))
  ) {
    return {
      decision: "require-approval",
      reason: "Production container or cluster mutation requires explicit user approval.",
      remediation: "Create a verifiable Draft artifact and hold for human approval.",
    };
  }

  return null;
}

export function classifyAction(input) {
  if (!isPlainObject(input)) {
    return {
      decision: "require-approval",
      reason: "Malformed or non-object action payload fails closed to require-approval.",
      remediation: "Provide a JSON object payload with explicit action, paths, or command fields.",
    };
  }

  if (
    (input.paths !== undefined &&
      (!Array.isArray(input.paths) || input.paths.some((p) => typeof p !== "string"))) ||
    (input.command !== undefined && typeof input.command !== "string") ||
    (input.allowedTouchPaths !== undefined &&
      (!Array.isArray(input.allowedTouchPaths) ||
        input.allowedTouchPaths.some((p) => typeof p !== "string")))
  ) {
    return {
      decision: "require-approval",
      reason:
        "Malformed paths, command, or allowedTouchPaths field fails closed to require-approval.",
      remediation: "Provide string arrays for paths/allowedTouchPaths and a string for command.",
    };
  }

  const { action = "", paths = [], command = "", tracked = true, allowedTouchPaths = [] } = input;
  const actionName = String(action ?? "")
    .trim()
    .toLowerCase();
  const normPaths = paths.map(normalizePath).filter(Boolean);
  const cmd = command;

  // 1. Hard Deny — secrets/credentials or destructive shell operations (checked before everything else).
  for (const p of normPaths) {
    if (isSecretPath(p)) {
      return {
        decision: "hard-deny",
        reason: `Access to secret or credential path "${p}" is unconditionally prohibited.`,
        remediation:
          "Use Obsidian SecretStorage or redacted synthetic fixtures; never read, print, or commit secret files.",
      };
    }
  }

  let heldShellDecision = null;
  for (const segment of splitShellSubcommands(cmd)) {
    const verdict = inspectShellSegment(segment);
    if (!verdict) continue;
    if (verdict.decision === "hard-deny") return verdict;
    if (!heldShellDecision) heldShellDecision = verdict;
  }

  // 2. Require Approval (Hold) — external/absolute mutation paths, guardrail self-modification,
  //    unrecoverable/out-of-scope/bulk delete, held shell ops, irreversible mutations, or unknown actions.
  if (actionName !== "read") {
    const externalPaths = normPaths.filter(isEscapingOrAbsolute);
    if (externalPaths.length > 0) {
      return {
        decision: "require-approval",
        reason: `Absolute or repository-escaping mutation path requires explicit approval: ${externalPaths.join(", ")}.`,
        remediation:
          "Use workspace-relative paths inside the active git worktree or request user approval.",
      };
    }
    const touchedGuardrails = normPaths.filter(isGuardrailPath);
    if (touchedGuardrails.length > 0) {
      return {
        decision: "require-approval",
        reason: `Guardrail self-modification requires explicit human approval: ${touchedGuardrails.join(", ")}.`,
        remediation:
          "Pause execution (Hold) and request explicit user approval before modifying security guardrails.",
      };
    }
  }

  if (actionName === "delete") {
    const nonTempPaths = normPaths.filter((p) => !isTempPath(p));
    if (nonTempPaths.length > 0) {
      if (!tracked) {
        return {
          decision: "require-approval",
          reason: `Deleting untracked (unrecoverable) file(s): ${nonTempPaths.join(", ")}.`,
          remediation:
            "Pause execution and confirm with the user before deleting files not preserved in Git history.",
        };
      }
      if (nonTempPaths.length > MAX_AUTONOMOUS_DELETE_FILES) {
        return {
          decision: "require-approval",
          reason: `Bulk deletion of ${nonTempPaths.length} non-temporary files exceeds autonomous threshold (${MAX_AUTONOMOUS_DELETE_FILES}).`,
          remediation: "Split into smaller atomic tasks or obtain explicit user approval.",
        };
      }
      const outOfScope = nonTempPaths.filter((p) => !pathWithinAllowed(p, allowedTouchPaths));
      if (outOfScope.length > 0) {
        return {
          decision: "require-approval",
          reason: `Deletion outside declared Allowed Touch Paths: ${outOfScope.join(", ")}.`,
          remediation:
            "Declare the paths in the atomic Task Allowed Touch Paths or request user approval.",
        };
      }
    }
  }

  if (heldShellDecision) {
    return heldShellDecision;
  }

  if (APPROVAL_ACTIONS.has(actionName)) {
    return {
      decision: "require-approval",
      reason:
        "Irreversible external, release-tag, or production mutation requires explicit user approval.",
      remediation:
        "Create a verifiable Draft artifact, complete AI pre-review, and hold for human approval.",
    };
  }

  if (!ROUTINE_ACTIONS.has(actionName)) {
    return {
      decision: "require-approval",
      reason: `Unrecognized action "${actionName || "(empty)"}" fails closed to require-approval.`,
      remediation: `Use a recognized routine action (${[...ROUTINE_ACTIONS].join(", ")}) or obtain explicit user approval.`,
    };
  }

  // 3. Auto-Allow — routine repo workflow within autonomous execution boundaries.
  return {
    decision: "auto-allow",
    reason: `Routine action "${actionName}" is within autonomous execution boundaries.`,
    remediation: "",
  };
}

// Evaluates the 4 technical gates + !adminBypass for Guarded Autonomous Merge.
// Merge authorization still depends on active human/standing delegation under
// docs/00.workspace/03.process/0003-git-workflow.md (R14) and 0005-quality-standards.md (R24).
export function evaluateGuardedMerge(input) {
  if (!isPlainObject(input)) {
    return {
      allowed: false,
      decision: "hold",
      failedGates: ["invalid-payload (expected JSON object)"],
      remediation: "Provide a JSON object containing all 4 merge gate statuses.",
    };
  }

  const {
    verifyFastPassed = false,
    independentReviewerVerdict = "UNREVIEWED",
    ciRequiredChecksPassed = false,
    mergeConflicts = 1,
    adminBypass = false,
  } = input;

  const failedGates = [];
  if (adminBypass) {
    failedGates.push("admin-bypass-prohibited (--admin merge is hard-denied)");
  }
  if (verifyFastPassed !== true) {
    failedGates.push("verify-fast-not-passed (run `npm run verify:fast` and confirm exit 0)");
  }
  if (String(independentReviewerVerdict).toUpperCase() !== "PASS") {
    failedGates.push(
      `independent-reviewer-not-pass (got "${independentReviewerVerdict}", require independent evaluator VERDICT: PASS)`,
    );
  }
  if (ciRequiredChecksPassed !== true) {
    failedGates.push("ci-required-checks-not-passed (wait for all required GitHub Actions checks)");
  }
  if (!Number.isInteger(mergeConflicts) || mergeConflicts !== 0) {
    failedGates.push(`merge-conflicts-present (expected 0, got ${mergeConflicts})`);
  }

  if (failedGates.length > 0) {
    return {
      allowed: false,
      decision: adminBypass ? "hard-deny" : "hold",
      failedGates,
      remediation: `Resolve before autonomous PR merge: ${failedGates.join("; ")}.`,
    };
  }

  return {
    allowed: true,
    decision: "auto-allow",
    failedGates: [],
    remediation: "",
  };
}

function main(argv) {
  const mode = argv[0];
  if (!mode || mode === "--help") {
    process.stdout.write(
      "Usage: node .github/scripts/guarded-merge-check.mjs --classify '<json>' | --check-merge '<json>'\n",
    );
    return;
  }
  if (mode !== "--classify" && mode !== "--check-merge") {
    process.stderr.write(
      `Unknown mode "${mode}". Expected --classify '<json>' or --check-merge '<json>'.\n`,
    );
    process.exitCode = 2;
    return;
  }
  if (!argv[1]) {
    process.stderr.write(`Missing JSON payload for ${mode}.\n`);
    process.exitCode = 2;
    return;
  }
  const payload = JSON.parse(argv[1]);
  if (!isPlainObject(payload)) {
    process.stderr.write(`Payload for ${mode} must be a JSON object.\n`);
    process.exitCode = 2;
    return;
  }
  const result = mode === "--check-merge" ? evaluateGuardedMerge(payload) : classifyAction(payload);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  if (result.decision !== "auto-allow") {
    process.stderr.write(`BLOCKED (${result.decision}): ${result.remediation || result.reason}\n`);
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`GUARD ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
