---
name: "docs-upkeep"
description: "Audit and repair documentation hygiene across docs/ and repository routers (alias: doc-hygiene-auditor). Detects bloated, stale, deficient, SSOT-violating, code-drifted, cross-conflicting, and undocumented-implementation docs using a native Node 26 ESM auditor."
metadata:
  title: "Docs Upkeep (doc-hygiene-auditor)"
  version: "1.0.0"
  type: "governance/skill"
  status: "active"
  owner: "Frontend Engineer"
  updated: "2027-01-02"
  aliases: ["doc-hygiene-auditor"]
---

# Docs Upkeep (`doc-hygiene-auditor`)

## Trigger

### When to Use

Run this skill after feature, governance, CI, or harness changes (and periodically during workspace upkeep) to detect and fix all 7 documentation hygiene defects:
1. Bloated documents (excessive length or redundant boilerplate)
2. Stale documents (legacy `.workspace/`, `docs/02.architecture/`, `scripts/ws.sh`, `python3 scripts/`, pre-2027 models)
3. Deficient documents (missing frontmatter fields or empty required headings)
4. SSOT violations (duplicate policy definitions conflicting with Stage 00 or `workspace-profile.yaml`)
5. Code-to-doc drift (references to deleted paths or undocumented `.github/scripts/*.mjs` / `src/*.ts`)
6. Cross-doc conflicts (broken relative links or conflicting statuses)
7. Undocumented implementation (new scripts, commands, or contracts missing from owning surface READMEs)

### When Not to Use

- Do not edit frozen archives under `docs/98.archive/` except for secret redaction.
- Do not modify historical audit evidence under `docs/90.references/02.audits/` to erase past observations.

## Procedure

1. Run `node .agents/skills/docs-upkeep/scripts/audit-docs.mjs` (or `npm run docs:upkeep`).
2. Review [the hygiene checklist](./references/hygiene-checklist.md) and [sample finding](./examples/sample-finding.md).
3. Fix, split, update, or retire each finding using [the audit report template](./assets/audit-report.md).
4. Re-run `npm run docs:upkeep` and `npm run validate:workspace` until exit `0`.

## Verification

- `npm run docs:upkeep` exits `0` with `0` blocking hygiene defects.
- `npm run validate:workspace` exits `0`.
