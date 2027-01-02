// Windows-native 100% Node 26 ESM Hook Runtime Engine for Antigravity, Claude, and Codex.
// Implements:
// - PreToolUse: 2B-R1 3-dir/2-file layout guard (file tools, Codex apply_patch, and shell commands),
//               3-tier security/deletion guard, 4-axis budget guard, fail-closed stdin parsing
// - PostToolUse: OTel JSONL trace
// - SessionStart: 3-folder runtime bootstrap + template-feedback notice
// - UserPromptSubmit: per-request unlimited request-brief pointer + OTel JSONL trace
// - Stop: always runs 2B-R1 layout check + bounded self-healing (<=2 retries, failure-hash halt,
//         stop_hook_active guard, <=15s) + automatic .workspace-tmp/ deletion (files AND directory)
// - PreCompact: structured handoff summary checkpoint to .workspace-memory/handoffs/
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { cleanWorkspaceTmp } from "./clean-workspace-tmp.mjs";
import { classifyAction } from "./guarded-merge-check.mjs";
import { checkAgentLayout } from "./verify-fast.mjs";

const defaultRepoRoot = path.resolve(import.meta.dirname, "../..");
const STOP_TIMEOUT_MS = 15_000;
const MAX_STOP_RETRIES = 2;

const FORBIDDEN_LAYOUT_PATH_RE =
  /(?:^|[\\/])(?:\.agent|\.gemini|\.cursor|\.windsurf|gemini\.md|agents\.override\.md|claude\.local\.md|codex\.md)(?:$|[\\/])/iu;
const FORBIDDEN_SHELL_LAYOUT_RE =
  /(?:^|[\s"'=><;|&/\\])(?:\.agent|\.gemini|\.cursor|\.windsurf|gemini\.md|agents\.override\.md|claude\.local\.md|codex\.md)(?:$|[\s"'/\\;|&])/iu;
const APPLY_PATCH_FILE_RE = /^\*\*\*\s+(?:Add|Update|Delete|Move to)\s+File:\s*(.+)$/gmu;

export function sanitizeSessionId(raw) {
  const cleaned = String(raw || "default")
    .trim()
    .replace(/[^a-zA-Z0-9._-]/gu, "_");
  return cleaned.slice(0, 64) || "default";
}

export function appendOtelSpan(repoRoot, sessionId, span) {
  const safeId = sanitizeSessionId(sessionId);
  const sessionDir = path.join(repoRoot, ".workspace-sessions", safeId);
  mkdirSync(sessionDir, { recursive: true });
  const tracePath = path.join(sessionDir, "otel-trace.jsonl");
  const record = {
    schema: "otel-span-v1",
    timestamp: new Date().toISOString(),
    session_id: safeId,
    ...span,
  };
  appendFileSync(tracePath, `${JSON.stringify(record)}\n`, "utf8");
  return tracePath;
}

export function evaluateBudget(usage = {}, limits = {}) {
  const defaults = {
    max_steps: 60,
    max_wall_time_sec: 1800,
    max_tokens: 400_000,
    max_cost_usd: 15.0,
  };
  const cfg = { ...defaults, ...limits };
  const exceeded = [];
  if (Number(usage.steps || 0) > cfg.max_steps) {
    exceeded.push(`steps=${usage.steps} > max_steps=${cfg.max_steps}`);
  }
  if (Number(usage.wall_time_sec || 0) > cfg.max_wall_time_sec) {
    exceeded.push(
      `wall_time_sec=${usage.wall_time_sec} > max_wall_time_sec=${cfg.max_wall_time_sec}`,
    );
  }
  if (Number(usage.tokens || 0) > cfg.max_tokens) {
    exceeded.push(`tokens=${usage.tokens} > max_tokens=${cfg.max_tokens}`);
  }
  if (Number(usage.cost_usd || 0) > cfg.max_cost_usd) {
    exceeded.push(`cost_usd=${usage.cost_usd} > max_cost_usd=${cfg.max_cost_usd}`);
  }
  return { ok: exceeded.length === 0, exceeded };
}

function extractPatchTargets(text) {
  const targets = [];
  const deletes = [];
  for (const match of String(text || "").matchAll(APPLY_PATCH_FILE_RE)) {
    const filePath = match[1].trim();
    if (!filePath) continue;
    targets.push(filePath);
    if (/^\*\*\*\s+Delete\s+File:/iu.test(match[0])) {
      deletes.push(filePath);
    }
  }
  return { targets, deletes };
}

export function handlePreToolUse(payload = {}, { repoRoot = defaultRepoRoot } = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      allow: false,
      exitCode: 2,
      decision: "hard-deny",
      message: "Malformed PreToolUse hook payload (fail-closed).",
    };
  }

  const toolName = String(payload.tool_name || payload.tool || "").toLowerCase();
  const toolInput =
    payload.tool_input && typeof payload.tool_input === "object" ? payload.tool_input : {};
  const paths = [];
  for (const key of ["file_path", "filePath", "path", "Path", "TargetFile", "AbsolutePath"]) {
    if (typeof toolInput[key] === "string" && toolInput[key].trim()) {
      paths.push(toolInput[key].trim());
    }
  }
  if (Array.isArray(toolInput.paths)) {
    for (const p of toolInput.paths) if (typeof p === "string" && p.trim()) paths.push(p.trim());
  }

  // Extract paths from Codex apply_patch payloads (passed via input, patch, or command).
  const isPatchTool = toolName.includes("apply_patch");
  const patchBody =
    typeof toolInput.patch === "string"
      ? toolInput.patch
      : typeof toolInput.input === "string"
        ? toolInput.input
        : isPatchTool && typeof toolInput.command === "string"
          ? toolInput.command
          : "";
  const patchInfo = patchBody ? extractPatchTargets(patchBody) : { targets: [], deletes: [] };
  for (const p of patchInfo.targets) paths.push(p);

  const command = isPatchTool ? "" : String(toolInput.command || toolInput.CommandLine || "");

  // 1. 2B-R1 Forbidden layout target guard on both file paths and shell commands (exit 2).
  for (const p of paths) {
    if (FORBIDDEN_LAYOUT_PATH_RE.test(p)) {
      return {
        allow: false,
        exitCode: 2,
        decision: "hard-deny",
        message: `2B-R1 violation: creating or modifying forbidden AI path "${p}" is prohibited (allowed: .agents/, .claude/, .codex/ and AGENTS.md, CLAUDE.md only).`,
      };
    }
  }
  if (command && FORBIDDEN_SHELL_LAYOUT_RE.test(command)) {
    const isSinglePlainDelete =
      /^\s*(?:rm|remove-item|git\s+rm)\b/iu.test(command) &&
      !/(?:&&|\|\||[;|><\r\n`]|[$]\()/u.test(command);
    if (!isSinglePlainDelete) {
      return {
        allow: false,
        exitCode: 2,
        decision: "hard-deny",
        message:
          "2B-R1 violation: shell command references a forbidden AI directory or instruction file (.agent/, .gemini/, GEMINI.md, etc.).",
      };
    }
  }

  // 2. 4-axis budget guard if usage counters were supplied.
  if (payload.budget_usage) {
    const budget = evaluateBudget(payload.budget_usage, payload.budget_limits);
    if (!budget.ok) {
      return {
        allow: false,
        exitCode: 2,
        decision: "hold",
        message: `Budget ceiling exceeded (${budget.exceeded.join("; ")}). Save a Git checkpoint and pause gracefully.`,
      };
    }
  }

  // 3. 3-tier security / deletion guard.
  let action = "edit";
  if (patchInfo.deletes.length > 0) {
    action = "delete";
  } else if (isPatchTool) {
    action = "edit";
  } else if (toolName.includes("read") || toolName.includes("grep") || toolName.includes("glob")) {
    action = "read";
  } else if (
    toolName.includes("bash") ||
    toolName.includes("shell") ||
    toolName.includes("command") ||
    command
  ) {
    action = "shell";
  } else if (toolName.includes("delete") || toolName.includes("remove")) {
    action = "delete";
  }

  if (paths.length > 0 || command) {
    const relPaths = paths.map((p) => {
      const resolved = path.isAbsolute(p) ? path.relative(repoRoot, p) : p;
      return resolved.replaceAll("\\", "/");
    });
    const verdict = classifyAction({
      action,
      paths: relPaths,
      command,
      tracked: payload.tracked !== false,
      allowedTouchPaths: Array.isArray(payload.allowed_touch_paths)
        ? payload.allowed_touch_paths
        : [],
    });
    if (verdict.decision !== "auto-allow") {
      return {
        allow: false,
        exitCode: 2,
        decision: verdict.decision,
        message: `${verdict.reason} ${verdict.remediation}`.trim(),
      };
    }
  }

  return { allow: true, exitCode: 0, decision: "auto-allow", message: "" };
}

export function evaluateStopSelfHealing(
  state = {},
  {
    stopHookActive = false,
    continuationActive = false,
    checkResult = { ok: true, output: "" },
    maxRetries = MAX_STOP_RETRIES,
  } = {},
) {
  if (stopHookActive || continuationActive) {
    return {
      action: "pass-through",
      reason: "Re-entrant stop guard active (stop_hook_active/continuationActive).",
      nextState: state,
    };
  }
  if (checkResult.ok) {
    return {
      action: "allow-stop",
      reason: "Scoped verification passed.",
      nextState: { retries: 0, lastFailureHash: "" },
    };
  }

  const failureHash = createHash("sha256")
    .update(String(checkResult.output || "unknown-failure"))
    .digest("hex")
    .slice(0, 16);
  const retries = Number(state.retries || 0);
  const prevHash = String(state.lastFailureHash || "");

  if (prevHash && prevHash === failureHash) {
    return {
      action: "halt-escalate",
      reason: `Identical failure hash (${failureHash}) repeated (2-strike halt). Escalate to frontier model tier (Carbon / Fable 5.2 / GPT-6.3 Astra) or report blocker.`,
      failureHash,
      nextState: { retries: retries + 1, lastFailureHash: failureHash },
    };
  }
  if (retries >= maxRetries) {
    return {
      action: "halt-escalate",
      reason: `Self-healing retry ceiling reached (${retries}/${maxRetries}). Stop loop and report exact failure evidence.`,
      failureHash,
      nextState: { retries, lastFailureHash: failureHash },
    };
  }
  return {
    action: "retry-self-heal",
    reason: `Verification failed (attempt ${retries + 1}/${maxRetries}, hash ${failureHash}). Fix reported errors before stopping.`,
    failureHash,
    nextState: { retries: retries + 1, lastFailureHash: failureHash },
  };
}

function readStdinJson({ failClosed = false } = {}) {
  if (process.stdin.isTTY) return {};
  const raw = readFileSync(0, "utf8").trim();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      if (failClosed) throw new Error("Hook stdin JSON must be an object.");
      return {};
    }
    return parsed;
  } catch (error) {
    if (failClosed) {
      throw new Error(`Malformed hook stdin JSON (fail-closed): ${error.message}`);
    }
    return {};
  }
}

function runSessionStart(repoRoot, provider, sessionId) {
  const layout = checkAgentLayout(repoRoot);
  const feedbackScript = path.join(
    repoRoot,
    ".agents",
    "skills",
    "template-feedback",
    "scripts",
    "template-feedback.mjs",
  );
  let feedbackNotice = "";
  if (existsSync(feedbackScript)) {
    const res = spawnSync(process.execPath, [feedbackScript, "notice", "--root", repoRoot], {
      cwd: repoRoot,
      encoding: "utf8",
      timeout: 5000,
    });
    if (res.status === 0 && res.stdout.trim()) {
      feedbackNotice = res.stdout.trim();
    }
  }
  appendOtelSpan(repoRoot, sessionId, {
    event: "SessionStart",
    provider,
    layout_ok: layout.ok,
  });
  if (!layout.ok) {
    process.stderr.write(`LAYOUT WARNING: ${layout.violations.join(" | ")}\n`);
  }
  if (feedbackNotice) {
    process.stdout.write(`${feedbackNotice}\n`);
  }
}

function runStop(repoRoot, provider, sessionId, payload) {
  const stopHookActive = Boolean(payload.stop_hook_active || payload.continuationActive);
  const stateDir = path.join(repoRoot, ".workspace-sessions", sanitizeSessionId(sessionId));
  mkdirSync(stateDir, { recursive: true });
  const stateFile = path.join(stateDir, "stop-heal-state.json");
  let prevState = { retries: 0, lastFailureHash: "" };
  if (existsSync(stateFile)) {
    try {
      prevState = JSON.parse(readFileSync(stateFile, "utf8"));
    } catch {
      prevState = { retries: 0, lastFailureHash: "" };
    }
  }

  // Always check 2B-R1 layout on Stop (even without run_verify_fast), plus optional full verify:fast.
  let checkResult = { ok: true, output: "" };
  if (!stopHookActive) {
    const layout = checkAgentLayout(repoRoot);
    if (!layout.ok) {
      checkResult = {
        ok: false,
        output: `2B-R1 layout violations:\n${layout.violations.join("\n")}`,
      };
    } else if (payload.run_verify_fast === true) {
      const res = spawnSync(
        process.execPath,
        [path.join(repoRoot, ".github", "scripts", "verify-fast.mjs")],
        { cwd: repoRoot, encoding: "utf8", timeout: STOP_TIMEOUT_MS },
      );
      checkResult = {
        ok: !res.error && res.status === 0,
        output: `${res.stdout || ""}\n${res.stderr || ""}\n${res.error?.message || ""}`.trim(),
      };
    }
  }

  const decision = evaluateStopSelfHealing(prevState, {
    stopHookActive,
    continuationActive: Boolean(payload.continuationActive),
    checkResult,
  });
  writeFileSync(stateFile, `${JSON.stringify(decision.nextState, null, 2)}\n`, "utf8");
  appendOtelSpan(repoRoot, sessionId, {
    event: "Stop",
    provider,
    action: decision.action,
    failure_hash: decision.failureHash || null,
  });

  if (decision.action === "allow-stop" || decision.action === "pass-through") {
    try {
      cleanWorkspaceTmp(repoRoot);
    } catch {
      // verify:fast --strict-clean enforces zero residual .workspace-tmp if an external lock occurred.
    }
    return;
  }

  process.stderr.write(`STOP SELF-HEALING (${decision.action}): ${decision.reason}\n`);
  if (decision.action === "retry-self-heal") {
    process.exitCode = 2;
  }
}

function runPreCompact(repoRoot, provider, sessionId, payload) {
  const handoffDir = path.join(repoRoot, ".workspace-memory", "handoffs");
  mkdirSync(handoffDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/gu, "-");
  const outPath = path.join(handoffDir, `compact-${sanitizeSessionId(sessionId)}-${stamp}.md`);
  const summary = String(
    payload.summary ||
      "PreCompact checkpoint captured; preserve active request-brief and constraints.",
  ).slice(0, 6000);
  writeFileSync(
    outPath,
    `# Compaction Handoff (${provider})\n\n- session_id: ${sanitizeSessionId(sessionId)}\n- timestamp: ${new Date().toISOString()}\n\n${summary}\n`,
    "utf8",
  );
  appendOtelSpan(repoRoot, sessionId, {
    event: "PreCompact",
    provider,
    handoff_path: path.relative(repoRoot, outPath).replaceAll("\\", "/"),
  });
}

function emitPreToolDeny(provider, decision, message) {
  if (provider === "antigravity") {
    // Antigravity reads PreToolUse decisions from JSON stdout with exit 0.
    process.stdout.write(`${JSON.stringify({ decision: "deny", reason: message })}\n`);
    return;
  }
  process.stderr.write(`PRE-TOOL BLOCKED (${decision}): ${message}\n`);
  process.exitCode = 2;
}

function main(argv) {
  const event = (argv[0] || "").toLowerCase();
  let provider = "antigravity";
  let repoRoot = defaultRepoRoot;
  for (let i = 1; i < argv.length; i += 1) {
    if (argv[i] === "--provider" && argv[i + 1]) {
      provider = argv[i + 1];
      i += 1;
    } else if (argv[i] === "--root" && argv[i + 1]) {
      repoRoot = path.resolve(argv[i + 1]);
      i += 1;
    } else {
      throw new Error(`Unknown flag "${argv[i]}".`);
    }
  }

  if (event === "pre-tool-use") {
    let payload;
    try {
      payload = readStdinJson({ failClosed: true });
    } catch (error) {
      emitPreToolDeny(provider, "hard-deny", error.message);
      return;
    }
    const res = handlePreToolUse(payload, { repoRoot });
    if (!res.allow) {
      emitPreToolDeny(provider, res.decision, res.message);
    }
    return;
  }

  const payload = readStdinJson({ failClosed: false });
  const sessionId = payload.session_id || process.env.SESSION_ID || `${provider}-session`;

  if (event === "post-tool-use") {
    appendOtelSpan(repoRoot, sessionId, {
      event: "PostToolUse",
      provider,
      tool: payload.tool_name || payload.tool || "unknown",
    });
    return;
  }
  if (event === "session-start") {
    runSessionStart(repoRoot, provider, sessionId);
    return;
  }
  if (event === "user-prompt-submit") {
    appendOtelSpan(repoRoot, sessionId, {
      event: "UserPromptSubmit",
      provider,
      brief_dir: `.workspace-sessions/${sanitizeSessionId(sessionId)}/briefs`,
    });
    return;
  }
  if (event === "stop") {
    runStop(repoRoot, provider, sessionId, payload);
    return;
  }
  if (event === "pre-compact") {
    runPreCompact(repoRoot, provider, sessionId, payload);
    return;
  }

  process.stderr.write(
    `Unknown hook event "${event}". Expected: pre-tool-use, post-tool-use, session-start, user-prompt-submit, stop, pre-compact.\n`,
  );
  process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`HOOK RUNTIME ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
