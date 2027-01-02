// Fail-closed Node 26 ESM secret scanner & allowlist validator.
// Validates .agents/config/secret-scan-allowlist.json (schema_version 1.0.0) and
// scans tracked or staged Git index blobs for prohibited secret paths or patterns.
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const defaultRepoRoot = path.resolve(import.meta.dirname, "../..");
const ALLOWLIST_REL = ".agents/config/secret-scan-allowlist.json";
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/u;
const MAX_TEXT_FILE_BYTES = 2 * 1024 * 1024;

const FORBIDDEN_SECRET_PATH_RE =
  /(?:^|\/)(?:\.env(?:\.(?!example$|template$)[^/]+)?(?:\/.*)?|secrets(?:\/.*)?|[^/]*credentials[^/]*(?:\/.*)?|\.ssh(?:\/.*)?|\.aws(?:\/.*)?|\.config\/gh\/hosts\.yml|\.codex\/auth\.json|[^/]+\.(?:pem|key))$/iu;

const SECRET_PATTERNS = [
  { id: "private-key-block", re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/u },
  { id: "github-classic-token", re: /\bgh[pousr]_[A-Za-z0-9]{36}\b/u },
  { id: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{40,}\b/u },
  { id: "aws-access-key-id", re: /\bAKIA[0-9A-Z]{16}\b/u },
  { id: "anthropic-api-key", re: /\bsk-ant-[A-Za-z0-9_-]{24,}\b/u },
  { id: "openai-api-key", re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/u },
  { id: "slack-token", re: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/u },
];

function isValidIsoCalendarDate(dateStr) {
  const m = DATE_RE.exec(dateStr);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
}

export function validateAllowlist(rootDir = defaultRepoRoot, nowIso = new Date().toISOString()) {
  const fullPath = path.join(rootDir, ALLOWLIST_REL);
  if (!existsSync(fullPath)) {
    return {
      ok: false,
      entries: [],
      errors: [`Missing required secret allowlist: ${ALLOWLIST_REL}`],
    };
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(fullPath, "utf8"));
  } catch (error) {
    return {
      ok: false,
      entries: [],
      errors: [`Malformed JSON in ${ALLOWLIST_REL}: ${error.message}`],
    };
  }
  const errors = [];
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    errors.push(`${ALLOWLIST_REL} must be a JSON object.`);
  } else {
    if (parsed.schema_version !== "1.0.0") {
      errors.push(`${ALLOWLIST_REL} schema_version must be "1.0.0".`);
    }
    if (!Array.isArray(parsed.entries)) {
      errors.push(`${ALLOWLIST_REL} entries must be an array.`);
    } else {
      const today = nowIso.slice(0, 10);
      for (const [idx, entry] of parsed.entries.entries()) {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
          errors.push(`Allowlist entry[${idx}] must be an object.`);
          continue;
        }
        for (const field of ["id", "path", "pattern_id", "reason", "expires_on"]) {
          if (typeof entry[field] !== "string" || !entry[field].trim()) {
            errors.push(`Allowlist entry[${idx}] missing non-empty "${field}".`);
          }
        }
        if (typeof entry.expires_on === "string") {
          if (!isValidIsoCalendarDate(entry.expires_on)) {
            errors.push(
              `Allowlist entry[${idx}] expires_on "${entry.expires_on}" is not a valid YYYY-MM-DD calendar date.`,
            );
          } else if (entry.expires_on < today) {
            errors.push(
              `Allowlist entry "${entry.id || idx}" expired on ${entry.expires_on} (fail-closed).`,
            );
          }
        }
      }
    }
  }
  return {
    ok: errors.length === 0,
    entries: Array.isArray(parsed?.entries) ? parsed.entries : [],
    errors,
  };
}

function gitEnv() {
  return {
    ...process.env,
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "safe.directory",
    GIT_CONFIG_VALUE_0: "*",
  };
}

function listGitFiles(rootDir, stagedOnly) {
  const args = stagedOnly
    ? ["diff", "--cached", "--name-only", "--diff-filter=ACMR"]
    : ["ls-files", "--cached", "--others", "--exclude-standard"];
  const res = spawnSync("git", args, { cwd: rootDir, encoding: "utf8", env: gitEnv() });
  if (res.error || res.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${res.stderr || res.error?.message}`);
  }
  const rawList = res.stdout
    .split(/\r?\n/u)
    .map((line) => line.trim().replaceAll("\\", "/"))
    .filter(Boolean);
  if (stagedOnly) {
    // Do NOT filter staged paths by working-tree existence (prevents TOCTOU index bypass).
    return [...new Set(rawList)].sort();
  }
  return [...new Set(rawList.filter((rel) => existsSync(path.join(rootDir, rel))))].sort();
}

function readStagedBlob(rootDir, rel) {
  const res = spawnSync("git", ["show", `:${rel}`], {
    cwd: rootDir,
    encoding: null,
    maxBuffer: MAX_TEXT_FILE_BYTES + 1024 * 1024,
    env: gitEnv(),
  });
  if (res.error || res.status !== 0) {
    throw new Error(`Cannot read staged blob ":${rel}" from Git index.`);
  }
  return res.stdout;
}

export function scanFilesForSecrets(
  rootDir,
  files,
  allowlistEntries = [],
  { stagedOnly = false } = {},
) {
  const allowSet = new Set(
    allowlistEntries.map((e) => `${String(e.path).replaceAll("\\", "/")}::${e.pattern_id}`),
  );
  const findings = [];

  for (const rel of files) {
    const normRel = String(rel).replaceAll("\\", "/");
    if (FORBIDDEN_SECRET_PATH_RE.test(normRel)) {
      findings.push({
        path: normRel,
        line: 0,
        patternId: "forbidden-secret-path",
        message: `Prohibited secret file path tracked/staged: ${normRel}`,
      });
      continue;
    }

    let buf;
    try {
      if (stagedOnly) {
        buf = readStagedBlob(rootDir, normRel);
      } else {
        const fullPath = path.join(rootDir, normRel);
        const stat = lstatSync(fullPath);
        if (!stat.isFile()) continue;
        if (stat.size > MAX_TEXT_FILE_BYTES) {
          findings.push({
            path: normRel,
            line: 0,
            patternId: "oversized-unscannable-file",
            message: `File ${normRel} exceeds ${MAX_TEXT_FILE_BYTES} bytes scan cap (fail-closed).`,
          });
          continue;
        }
        buf = readFileSync(fullPath);
      }
    } catch (error) {
      findings.push({
        path: normRel,
        line: 0,
        patternId: "unreadable-file",
        message: `Cannot read ${normRel} for secret scanning (fail-closed): ${error.message}`,
      });
      continue;
    }

    if (buf.length > MAX_TEXT_FILE_BYTES) {
      findings.push({
        path: normRel,
        line: 0,
        patternId: "oversized-unscannable-file",
        message: `Staged file ${normRel} exceeds ${MAX_TEXT_FILE_BYTES} bytes scan cap (fail-closed).`,
      });
      continue;
    }
    if (buf.includes(0)) continue; // skip verified binary files
    const lines = buf.toString("utf8").split(/\r?\n/u);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const pat of SECRET_PATTERNS) {
        if (pat.re.test(line)) {
          if (allowSet.has(`${normRel}::${pat.id}`)) continue;
          findings.push({
            path: normRel,
            line: i + 1,
            patternId: pat.id,
            message: `Matched secret pattern "${pat.id}" at ${normRel}:${i + 1} (redacted).`,
          });
        }
      }
    }
  }

  return findings;
}

function main(argv) {
  let stagedOnly = false;
  let rootDir = defaultRepoRoot;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--staged") {
      stagedOnly = true;
    } else if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) throw new Error("--root requires a directory path.");
      rootDir = path.resolve(next);
      i += 1;
    } else {
      throw new Error(`Unknown flag "${arg}". Supported: --staged, --root <dir>.`);
    }
  }

  const allow = validateAllowlist(rootDir);
  if (!allow.ok) {
    for (const err of allow.errors) process.stderr.write(`SECRET ALLOWLIST ERROR: ${err}\n`);
    process.exitCode = 2;
    return;
  }

  const files = listGitFiles(rootDir, stagedOnly);
  const findings = scanFilesForSecrets(rootDir, files, allow.entries, { stagedOnly });
  if (findings.length > 0) {
    for (const f of findings) process.stderr.write(`SECRET FINDING: ${f.message}\n`);
    process.exitCode = 2;
    return;
  }
  process.stdout.write(
    `SECRET SCAN PASSED: ${files.length} ${stagedOnly ? "staged" : "tracked"} files clean (allowlist entries=${allow.entries.length}).\n`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`SECRET SCAN ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
