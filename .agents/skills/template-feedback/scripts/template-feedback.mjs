// Self-contained Node 26 ESM script for the template-feedback skill.
// Uses ONLY internal skill resources (zero references to repository-root scripts/ or tests/).
import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MODE_FILE = ".project-template.json";
const RECORD_REL = ".agents/config/template-feedback.json";
const SKILL_REL = ".agents/skills/template-feedback/SKILL.md";
const CADENCE_DAYS = 7;
const NOTICE_TIMEOUT_MS = 5000;

const FILLED_RE =
  /^docs\/(?:0[1-5]|90|98)\.|^docs\/99\.templates\/registry\.json$|^(?:README|CHANGELOG)\.md$|^\.agents\/config\/|^\.agents\/local\/|^\.project-template\.json$/u;
const SHARED_RE =
  /^(?:\.agents|\.claude|\.codex|\.github|docs\/00\.workspace|docs\/99\.templates)\/|^(?:AGENTS|CLAUDE)\.md$|^workspace-profile\.yaml$/u;
const REPO_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/u;
const SHA_RE = /^[0-9a-f]{40,64}$/u;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/u;

function runGit(rootDir, args, timeoutMs = 15_000) {
  const cleanEnv = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (!k.startsWith("GIT_")) cleanEnv[k] = v;
  }
  cleanEnv.GIT_NO_LAZY_FETCH = "1";
  cleanEnv.GIT_CONFIG_COUNT = "1";
  cleanEnv.GIT_CONFIG_KEY_0 = "safe.directory";
  cleanEnv.GIT_CONFIG_VALUE_0 = "*";

  const res = spawnSync("git", ["-c", "core.quotePath=false", "-C", rootDir, ...args], {
    encoding: "utf8",
    env: cleanEnv,
    timeout: timeoutMs,
  });
  if (res.error || res.status !== 0) {
    throw new Error(
      `git ${args[0]} failed: ${(res.stderr || res.error?.message || "unknown error").trim()}`,
    );
  }
  return res.stdout;
}

function gitSucceeds(rootDir, args) {
  try {
    runGit(rootDir, args);
    return true;
  } catch {
    return false;
  }
}

export function readWorkspaceMode(rootDir) {
  try {
    const data = JSON.parse(readFileSync(path.join(rootDir, MODE_FILE), "utf8"));
    return typeof data.workspace_mode === "string" ? data.workspace_mode : null;
  } catch {
    return null;
  }
}

export function readRecord(rootDir, nowDateStr = new Date().toISOString().slice(0, 10)) {
  try {
    const data = JSON.parse(readFileSync(path.join(rootDir, RECORD_REL), "utf8"));
    const name = data.repository;
    const commit = data.commit_id || data.commit;
    const reported = data.reported;
    if (name !== null && name !== "" && (typeof name !== "string" || !REPO_NAME_RE.test(name))) {
      return null;
    }
    if (typeof reported !== "string" || !ISO_DATE_RE.test(reported) || reported > nowDateStr) {
      return null;
    }
    if (typeof commit !== "string" || !SHA_RE.test(commit)) {
      return null;
    }
    const enabled = (data.enabled ?? Boolean(name)) === true;
    return { repository: name || "", reported, commit, enabled };
  } catch {
    return null;
  }
}

function findDerivedStart(rootDir, timeoutMs = 15_000) {
  if (readWorkspaceMode(rootDir) !== "derived") return null;
  const out = runGit(
    rootDir,
    ["log", "--format=%H %cs", "-S", '"derived"', "--", MODE_FILE],
    timeoutMs,
  ).trim();
  if (!out) return null;
  const parts = out.split(/\s+/u);
  return parts.length >= 2
    ? { commit: parts[parts.length - 2], date: parts[parts.length - 1] }
    : null;
}

function assertFullHistory(rootDir) {
  if (runGit(rootDir, ["rev-parse", "--is-shallow-repository"]).trim() === "true") {
    throw new Error("the history is cut off; run: git fetch --unshallow");
  }
  if (gitSucceeds(rootDir, ["config", "--get-regexp", "^remote\\..*\\.partialclonefilter$"])) {
    throw new Error("this clone leaves out old files; use one without --filter");
  }
}

function daysBetween(olderIso, newerIso) {
  const diffMs = Date.parse(`${newerIso}T00:00:00Z`) - Date.parse(`${olderIso}T00:00:00Z`);
  return Math.floor(diffMs / 86_400_000);
}

export function buildNotice(rootDir, nowDateStr = new Date().toISOString().slice(0, 10)) {
  const rec = readRecord(rootDir, nowDateStr);
  const start = rec ? null : findDerivedStart(rootDir, NOTICE_TIMEOUT_MS);
  const since = rec ? rec.reported : start?.date || null;
  if (!since || readWorkspaceMode(rootDir) === "template" || (rec && !rec.enabled)) {
    return "";
  }
  const passed = daysBetween(since, nowDateStr);
  if (passed < CADENCE_DAYS) return "";
  const owner = rec?.repository || "the template";
  const action = rec
    ? `report improvements to ${owner}`
    : "ask the user once whether to switch on weekly reports to the template";
  const skillPlace = existsSync(path.join(rootDir, SKILL_REL))
    ? SKILL_REL
    : `${SKILL_REL} of ${owner}`;
  return `Template feedback: ${passed} days without a report; ${action} with the Skill template-feedback (\`node .agents/skills/template-feedback/scripts/template-feedback.mjs\`; ${skillPlace})`;
}

export function buildStatus(rootDir, nowDateStr = new Date().toISOString().slice(0, 10)) {
  assertFullHistory(rootDir);
  const mode = readWorkspaceMode(rootDir);
  if (mode === "template") return "This is the template.";
  const start = findDerivedStart(rootDir);
  const rec = readRecord(rootDir, nowDateStr);
  if (!start && !rec) {
    if (mode === "derived") {
      return "This project was made from the template, but that is not committed.";
    }
    return "Not made from the template as far as the history shows. When the user wants weekly reports: on --repository <owner/name>, or on --unnamed";
  }

  const known = Boolean(rec && gitSucceeds(rootDir, ["cat-file", "-e", `${rec.commit}^{commit}`]));
  const newCommits = known
    ? new Set(
        runGit(rootDir, ["rev-list", `${rec.commit}..HEAD`])
          .split(/\r?\n/u)
          .filter(Boolean),
      )
    : null;

  let head;
  let span;
  let ours;
  if (start) {
    const day = known ? rec.reported : start.date;
    head = `Changes to files of the template since ${day}:`;
    span = [`${start.commit}..HEAD`];
    ours = new Set(
      runGit(rootDir, ["ls-tree", "-r", "--name-only", start.commit])
        .split(/\r?\n/u)
        .filter(Boolean),
    );
  } else {
    head = `Changes to what may be shared with the template since ${rec.reported}:`;
    span = known ? [`${rec.commit}..HEAD`] : [`--since=${rec.reported}T00:00:00Z`];
    ours = new Set();
  }

  if (rec && !known) {
    const gap = start ? "" : " (older commits that were merged later may be missing)";
    head = `The reported commit is not in this clone${gap}. ${head}`;
  }
  head = rec
    ? `Switched ${rec.enabled ? "on" : "off"}. ${head}`
    : `Not decided yet; the user says on or off. ${head}`;

  const log = runGit(rootDir, [
    "log",
    "--reverse",
    "--no-merges",
    "-M",
    "--name-status",
    "--format=%x00%H%n%h %cs %s",
    ...span,
  ]);
  const lines = [head];
  for (const entry of log.split("\0").filter(Boolean)) {
    const [commit, subject, ...changes] = entry.split(/\r?\n/u);
    const own = [];
    for (const change of changes.filter(Boolean)) {
      const parts = change.split("\t");
      const name = parts[1] || "";
      const moved = parts[2] || "";
      if (ours.has(name) || (!start && SHARED_RE.test(name))) {
        if (moved) ours.add(moved);
        if (!FILLED_RE.test(name)) own.push(moved || name);
      }
    }
    if (own.length > 0 && (!newCommits || newCommits.has(commit))) {
      lines.push(subject, ...own.map((n) => `  ${n}`));
    }
  }
  return lines.length > 1 ? lines.join("\n") : `${head} none`;
}

export function writeDecision(
  rootDir,
  command,
  { repository = null, unnamed = false, nowDateStr = new Date().toISOString().slice(0, 10) } = {},
) {
  if (readWorkspaceMode(rootDir) === "template") {
    throw new Error("the template does not report to itself");
  }
  if (repository && !REPO_NAME_RE.test(repository)) {
    throw new Error("--repository must match owner/name");
  }
  const targetPath = path.join(rootDir, RECORD_REL);
  // Inspect every ancestor segment and the target itself with lstatSync BEFORE mkdirSync
  // (never use existsSync first, because existsSync returns false on dangling symlinks).
  let walk = path.resolve(rootDir);
  for (const segment of RECORD_REL.split("/")) {
    walk = path.join(walk, segment);
    let stat;
    try {
      stat = lstatSync(walk);
    } catch (error) {
      if (error?.code === "ENOENT") continue;
      throw error;
    }
    if (stat.isSymbolicLink()) {
      throw new Error(`${RECORD_REL} traverses a symlink at "${segment}"`);
    }
  }
  const old = readRecord(rootDir, nowDateStr);
  const chosenName = unnamed ? "" : repository;
  if (command === "on" && chosenName === null && !old?.repository) {
    throw new Error("on needs --repository owner/name or --unnamed");
  }
  if (command === "record" && !old?.enabled) {
    throw new Error("it is not switched on; only the user does that");
  }

  let commit = runGit(rootDir, ["rev-parse", "HEAD"]).trim();
  let reported = nowDateStr;
  if (command !== "record") {
    if (old) {
      commit = old.commit;
      reported = old.reported;
    } else {
      assertFullHistory(rootDir);
      const start = findDerivedStart(rootDir);
      if (start) {
        commit = start.commit;
        reported = start.date;
      }
    }
  }

  const data = {
    schema_version: 1,
    enabled: command !== "off",
    repository: chosenName !== null ? chosenName : old?.repository || "",
    reported,
    commit_id: commit,
  };
  mkdirSync(path.dirname(targetPath), { recursive: true });
  const realParent = realpathSync(path.dirname(targetPath));
  const realRoot = realpathSync(rootDir);
  const relParent = path.relative(realRoot, realParent);
  if (relParent === ".." || relParent.startsWith(`..${path.sep}`) || path.isAbsolute(relParent)) {
    throw new Error(`${RECORD_REL} resolves outside repository root`);
  }
  writeFileSync(targetPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  return data;
}

function findDefaultRoot() {
  let cur = path.resolve(import.meta.dirname);
  while (true) {
    if (existsSync(path.join(cur, ".git"))) return cur;
    const parent = path.dirname(cur);
    if (parent === cur) return process.cwd();
    cur = parent;
  }
}

function main(argv) {
  let command = "status";
  let rootDir = findDefaultRoot();
  let repository = null;
  let unnamed = false;
  const validCommands = new Set(["status", "notice", "on", "off", "record"]);

  let i = 0;
  if (argv[0] && !argv[0].startsWith("-")) {
    command = argv[0];
    i = 1;
  }
  if (!validCommands.has(command)) {
    throw new Error(`Unknown command "${command}". Expected: status, notice, on, off, record.`);
  }
  for (; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) throw new Error("--root requires a directory path.");
      rootDir = path.resolve(next);
      i += 1;
    } else if (arg === "--repository") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) throw new Error("--repository requires owner/name.");
      repository = next;
      i += 1;
    } else if (arg === "--unnamed") {
      unnamed = true;
    } else {
      throw new Error(`Unknown argument "${arg}".`);
    }
  }
  if (repository && unnamed) {
    throw new Error("--repository and --unnamed are mutually exclusive.");
  }
  if ((repository !== null || unnamed) && command !== "on") {
    throw new Error("only 'on' accepts --repository or --unnamed.");
  }

  if (command === "on" || command === "off" || command === "record") {
    writeDecision(rootDir, command, { repository, unnamed });
    return;
  }
  const output = command === "notice" ? buildNotice(rootDir) : buildStatus(rootDir);
  if (output) {
    process.stdout.write(`${output}\n`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    if (process.argv[2] === "notice") {
      process.exitCode = 0;
    } else {
      process.stderr.write(`ERROR: ${error.message}\n`);
      process.exitCode = 1;
    }
  }
}
