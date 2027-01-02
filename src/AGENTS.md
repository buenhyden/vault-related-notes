# AGENTS.md

> Agent route for Obsidian plugin source files.

## Scope

### Allowed Scope

`src/` holds the three TypeScript modules of the Vault Related Notes Obsidian
desktop plugin (`core.ts`, `wiki.ts`, `main.ts`). Agents implement and maintain
plugin behavior here under the owning role named in Instruction Precedence.

#### Non-goals

Work outside `src/` (such as `tests/application/`, `.github/`, or Stage
00 policies) routes to its own folder router or the root router.

### Instruction Precedence

- Owner: [Frontend Engineer](../.agents/roles/frontend-engineer.md)
- Procedures:
  [Obsidian Plugin Build and Release](../.agents/local/skills/obsidian-plugin-build-and-release/SKILL.md),
  [Obsidian UI and Theme](../.agents/local/skills/obsidian-ui-and-theme/SKILL.md),
  [Wiki API Client Contract](../.agents/local/skills/wiki-api-client-contract/SKILL.md),
  [Obsidian Plugin Testing](../.agents/local/skills/obsidian-plugin-testing/SKILL.md),
  [Design System](../DESIGN.md), and
  [Plugin Structure](../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)
- Claude: [agent](../.claude/agents/frontend-engineer.md) and Skills
  [build-and-release](../.claude/skills/obsidian-plugin-build-and-release/SKILL.md),
  [ui-and-theme](../.claude/skills/obsidian-ui-and-theme/SKILL.md),
  [wiki-api-client](../.claude/skills/wiki-api-client-contract/SKILL.md),
  [testing](../.claude/skills/obsidian-plugin-testing/SKILL.md)
- Codex: [agent](../.codex/agents/frontend-engineer.toml)

## Workflow

### Intake

- Preserve one-way layering: `main.ts -> wiki.ts -> core.ts`. Keep `core.ts`
  and `wiki.ts` free of `obsidian` imports so Node 26 unit tests run directly.
- Maintain zero runtime npm dependencies, zero child processes, zero
  environment-variable reads, and read-only Wiki API access.
- Store Wiki URL and read-only token only in Obsidian `SecretStorage`; keep
  `data.json` secret-free and always enforce `**/R-Personal-Briefing` exclusion.
- Keep Obsidian host CSS variables primary with `--vrn-*` `DESIGN.md` fallbacks
  and WCAG 2.2 AA contrast and keyboard operability.

### Execution

- Follow RED-GREEN-REFACTOR with unit tests in `tests/application/core.unit.test.mjs`
  or `wiki.unit.test.mjs` and bundled integration tests in `plugin*.integration.test.mjs`.
- Never commit secrets, personal note content, or unverified `main.js` bundles.

## Boundaries

### Authority

The Hard Stops and Handoffs of [Frontend
Engineer](../.agents/roles/frontend-engineer.md#hard-stops) state when work here
stops and escalates; [Approval
Boundaries](../docs/00.workspace/04.quality/0001-approval-boundaries.md) governs
protected actions; [Postflight](../docs/00.workspace/04.quality/0004-postflight.md)
states what blocks completion.

### Secrets and External Effects

Follow [Approval Boundaries](../docs/00.workspace/04.quality/0001-approval-boundaries.md)
and [Data Handling](../docs/00.workspace/04.quality/0002-data-handling.md): never
transmit note bodies, log credentials, or use write/admin Wiki keys.

## Verification

### Checks

- `npm run format`
- `npm run verify:fast` (sub-5s loop: oxfmt, oxlint with `.oxlintrc.json` `node/no-process-env` and layering guards, incremental `tsc --noEmit`, low-noise unit tests)
- `npm run test:contract` (manifest/bundle budget, non-destructive sample-vault fixture, URL/token sanitization property tests, graph/cache perf guardrails, Golden Eval integrity)
- `npm run check` and `npm run test:coverage:diff` (full build, unit + contract + integration tests, LCOV floors + PR diff coverage >= 90%)

### Reporting

Record executed commands, coverage floors (`src/core.ts` >= 90%, `src/wiki.ts`
>= 90%, `main.js` >= 95%), and any check not run under
[Postflight](../docs/00.workspace/04.quality/0004-postflight.md).

#### Handoff

Hand work off through the owning Spec Task or PR body when no Spec is required.
