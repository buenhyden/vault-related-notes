# Claude Native Surface (`.claude/`)

- **Root shim**: [CLAUDE.md](../CLAUDE.md) imports `AGENTS.md`, `.agents/governance/bootstrap.md`, and `docs/00.workspace/04.quality/0001-approval-boundaries.md`.
- **Settings & Hooks**: [settings.json](./settings.json) disables `autoMemoryEnabled`, enforces 3-tier permissions (`allow`/`ask`/`deny`), and routes all lifecycle hooks to Windows-native `node .github/scripts/hook-runtime.mjs`.
- **Role Adapters (6 lean)**: `.claude/agents/*.md` mapped via [role-projections.json](./role-projections.json) (`fable-5.2` / `opus-5.6` / `sonnet-5.6` / `haiku-5.5`).
- **Path Rules**: [obsidian-plugin.md](./rules/obsidian-plugin.md) scopes Obsidian plugin invariants to `src/**`, `styles.css`, `esbuild.config.mjs`, `manifest.json`.
- **Skills**: `.claude/skills/*/SKILL.md` thin routes to `.agents/skills/` (6 common) and `.agents/local/skills/` (4 local Obsidian skills).
