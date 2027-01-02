// Periodic (weekly default / daily optional) request-to-governance/skill codification analyzer.
// Pure Node 26 ESM, read-only: scans accumulated request-briefs, diagnostics, and existing
// skills/rules to propose 0-token guards, skill merges, rules, or stale-rule pruning candidates.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const VALID_CADENCES = new Set(["daily", "weekly"]);
const DEFAULT_CADENCE = "weekly";
const DEFAULT_MIN_RECURRENCE = 2;
const DEFAULT_STALE_DAYS = 30;
const DAY_MS = 86_400_000;

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "use",
  "when",
  "from",
  "this",
  "that",
  "with",
  "into",
  "onto",
  "not",
  "are",
  "was",
  "were",
  "has",
  "have",
  "had",
  "can",
  "will",
  "all",
  "any",
  "its",
  "new",
  "non",
  "only",
  "via",
  "per",
  "after",
  "before",
  "must",
  "should",
  "file",
  "files",
  "rule",
  "rules",
  "policy",
  "workflow",
  "check",
  "checks",
]);

function tokenize(text) {
  return new Set(
    String(text ?? "")
      .toLowerCase()
      .split(/[^a-z0-9가-힣_]+/u)
      .filter((tok) => tok.length >= 3 && !STOPWORDS.has(tok)),
  );
}

function findMatchingSkill(theme, existingSkills) {
  const themeTokens = tokenize(theme);
  if (themeTokens.size === 0) return null;
  let best = null;
  let bestScore = 0;
  for (const skill of existingSkills) {
    const nameTokens = tokenize(skill.name);
    const descTokens = tokenize(skill.description || "");
    let nameHits = 0;
    let totalHits = 0;
    for (const tok of themeTokens) {
      const inName = nameTokens.has(tok);
      const inDesc = descTokens.has(tok);
      if (inName) nameHits += 1;
      if (inName || inDesc) totalHits += 1;
    }
    const qualifies = totalHits >= 2 || nameHits >= 1;
    const score = nameHits * 3 + totalHits;
    if (qualifies && score > bestScore) {
      bestScore = score;
      best = skill.name;
    }
  }
  return best;
}

function recommendLayer(entry, existingSkills) {
  if (entry.deterministicEnforceable) {
    return { targetLayer: "zero-token-guard", mergeTarget: null };
  }
  if (entry.kind === "path-invariant") {
    return { targetLayer: "conditional-rule", mergeTarget: null };
  }
  if (entry.kind === "policy") {
    return { targetLayer: "governance", mergeTarget: null };
  }
  const matchedSkill = findMatchingSkill(entry.theme, existingSkills);
  if (matchedSkill) {
    return { targetLayer: "merge-existing-skill", mergeTarget: matchedSkill };
  }
  if (entry.kind === "procedure") {
    return { targetLayer: "new-skill", mergeTarget: null };
  }
  return { targetLayer: "governance", mergeTarget: null };
}

export function analyzeCodificationInputs({
  records = [],
  existingSkills = [],
  rules = [],
  cadence = DEFAULT_CADENCE,
  minRecurrence = DEFAULT_MIN_RECURRENCE,
  staleRulePruneDays = DEFAULT_STALE_DAYS,
  nowIso = new Date().toISOString(),
} = {}) {
  if (!VALID_CADENCES.has(cadence)) {
    throw new RangeError(`Invalid cadence "${cadence}". Expected "daily" or "weekly".`);
  }
  if (!Number.isInteger(minRecurrence) || minRecurrence < 1) {
    throw new RangeError(`Invalid minRecurrence "${minRecurrence}". Expected integer >= 1.`);
  }
  if (!Number.isInteger(staleRulePruneDays) || staleRulePruneDays < 1) {
    throw new RangeError(
      `Invalid staleRulePruneDays "${staleRulePruneDays}". Expected integer >= 1.`,
    );
  }
  const nowMs = Date.parse(nowIso);
  if (!Number.isFinite(nowMs)) {
    throw new RangeError(`Invalid nowIso timestamp "${nowIso}".`);
  }

  const grouped = new Map();
  for (const rec of records) {
    const key = String(rec.theme ?? "")
      .trim()
      .toLowerCase();
    if (!key) continue;
    let bucket = grouped.get(key);
    if (!bucket) {
      bucket = {
        theme: String(rec.theme).trim(),
        count: 0,
        sources: [],
        kind: rec.kind || "procedure",
        deterministicEnforceable: Boolean(rec.deterministicEnforceable),
      };
      grouped.set(key, bucket);
    }
    bucket.count += 1;
    if (rec.source) bucket.sources.push(rec.source);
    if (rec.deterministicEnforceable) bucket.deterministicEnforceable = true;
  }

  const promotionCandidates = [];
  for (const bucket of [...grouped.values()].sort((a, b) => b.count - a.count)) {
    if (bucket.count < minRecurrence) continue;
    const { targetLayer, mergeTarget } = recommendLayer(bucket, existingSkills);
    promotionCandidates.push({
      theme: bucket.theme,
      recurrenceCount: bucket.count,
      targetLayer,
      mergeTarget,
      sources: bucket.sources,
      requiresRegressionEval: true,
    });
  }

  const staleRuleCandidates = [];
  for (const rule of rules) {
    const hasTelemetry = Boolean(rule.lastTriggeredAt);
    const timestamp = rule.lastTriggeredAt || rule.updatedAt || "";
    const lastMs = Date.parse(timestamp);
    if (!Number.isFinite(lastMs)) continue;
    const ageDays = Math.floor((nowMs - lastMs) / DAY_MS);
    if (ageDays >= staleRulePruneDays) {
      staleRuleCandidates.push({
        path: rule.path,
        ageDays,
        ageSource: hasTelemetry ? "telemetry" : "mtime-fallback",
        recommendation: hasTelemetry
          ? "Review for pruning or consolidation (unused >= threshold days)."
          : "Review for pruning or consolidation (unmodified >= threshold days; mtime fallback, not trigger telemetry).",
      });
    }
  }

  return {
    cadence,
    minRecurrence,
    staleRulePruneDays,
    scannedRecords: records.length,
    promotionCandidates,
    staleRuleCandidates,
  };
}

function loadRepoSkills(repoRoot) {
  const dir = path.join(repoRoot, ".agents", "skills");
  if (!existsSync(dir)) return [];
  const skills = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillMd = path.join(dir, entry.name, "SKILL.md");
    if (!existsSync(skillMd)) continue;
    const text = readFileSync(skillMd, "utf8");
    const descMatch = /^description:\s*"?([^"\n]+)"?/mu.exec(text);
    skills.push({ name: entry.name, description: descMatch ? descMatch[1] : "" });
  }
  return skills;
}

function loadRepoRules(repoRoot) {
  const dir = path.join(repoRoot, ".agents", "rules");
  if (!existsSync(dir)) return [];
  const rules = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    const full = path.join(dir, entry.name);
    const text = readFileSync(full, "utf8");
    const triggeredMatch = /^last_triggered_at:\s*"?([^"\n]+)"?/mu.exec(text);
    rules.push({
      path: `.agents/rules/${entry.name}`,
      lastTriggeredAt: triggeredMatch ? triggeredMatch[1].trim() : "",
      updatedAt: statSync(full).mtime.toISOString(),
    });
  }
  return rules;
}

function loadBriefRecords(repoRoot) {
  const sessionsDir = path.join(repoRoot, ".workspace-sessions");
  if (!existsSync(sessionsDir)) return [];
  const records = [];
  for (const session of readdirSync(sessionsDir, { withFileTypes: true })) {
    if (!session.isDirectory()) continue;
    const briefsDir = path.join(sessionsDir, session.name, "briefs");
    if (!existsSync(briefsDir)) continue;
    for (const entry of readdirSync(briefsDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const text = readFileSync(path.join(briefsDir, entry.name), "utf8");
      for (const match of text.matchAll(/^-\s*codification_theme:\s*(.+)$/gmu)) {
        records.push({
          theme: match[1].trim(),
          source: `.workspace-sessions/${session.name}/briefs/${entry.name}`,
          kind: "procedure",
        });
      }
    }
  }
  return records;
}

function parseCliArgs(argv) {
  let json = false;
  let customRoot = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--root") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--root requires an explicit directory path.");
      }
      customRoot = path.resolve(next);
      i += 1;
    } else {
      throw new Error(`Unknown flag "${arg}". Supported: --json, --root <dir>.`);
    }
  }
  const repoRoot = customRoot || path.resolve(import.meta.dirname, "../..");
  if (!existsSync(repoRoot) || !statSync(repoRoot).isDirectory()) {
    throw new Error(`Target root does not exist or is not a directory: ${repoRoot}`);
  }
  return { json, repoRoot };
}

function main(argv) {
  const { json, repoRoot } = parseCliArgs(argv);
  const bindingPath = path.join(repoRoot, ".agents", "config", "project-binding.json");
  let cadence = DEFAULT_CADENCE;
  let minRecurrence = DEFAULT_MIN_RECURRENCE;
  let staleRulePruneDays = DEFAULT_STALE_DAYS;
  if (existsSync(bindingPath)) {
    const binding = JSON.parse(readFileSync(bindingPath, "utf8"));
    const cfg = binding.periodic_request_codification || {};
    if (cfg.cadence !== undefined) cadence = cfg.cadence;
    if (cfg.min_recurrence_threshold !== undefined) {
      minRecurrence = cfg.min_recurrence_threshold;
    }
    if (cfg.stale_rule_prune_days !== undefined) {
      staleRulePruneDays = cfg.stale_rule_prune_days;
    }
  }

  const report = analyzeCodificationInputs({
    records: loadBriefRecords(repoRoot),
    existingSkills: loadRepoSkills(repoRoot),
    rules: loadRepoRules(repoRoot),
    cadence,
    minRecurrence,
    staleRulePruneDays,
  });

  if (json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return;
  }
  process.stdout.write(
    `Request Codification Review (${report.cadence}): scanned=${report.scannedRecords}, candidates=${report.promotionCandidates.length}, stale_rules=${report.staleRuleCandidates.length}\n`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`CODIFICATION REVIEW ERROR: ${error.message}\n`);
    process.exitCode = 2;
  }
}
