---
title: "Provider Support Matrix"
version: "9.0.0"
type: "governance/provider"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Provider Support Matrix

All three supported providers share root `AGENTS.md`, `workspace-profile.yaml`, `.agents/`, and the Windows-native Node 26 ESM hook engine (`.github/scripts/hook-runtime.mjs`).

| Capability | Antigravity | Claude | Codex |
| --- | --- | --- | --- |
| Root entrypoint | `AGENTS.md` | `CLAUDE.md` (`@AGENTS.md`) | `AGENTS.md` |
| Native settings dir | `.agents/` (no `.agent/` or `GEMINI.md`) | `.claude/` | `.codex/` |
| Role adapters (6 lean) | `.agents/roles/*.md` + `.agents/agents/code-reviewer.md` | `.claude/agents/*.md` (`opus-5.6`/`sonnet-5.6`/`haiku-5.5`) | `.codex/agents/*.toml` (`gpt-6.2-sol`/`gpt-6.1-terra`/`gpt-6-luna`) |
| Path-scoped rules | `.agents/rules/antigravity-workspace.md`, `.agents/local/rules/obsidian-plugin.md` | `.claude/rules/obsidian-plugin.md` | Folder `AGENTS.md` chain |
| Native hooks | `.agents/hooks.json` -> `node .github/scripts/hook-runtime.mjs` | `.claude/settings.json` -> `node .github/scripts/hook-runtime.mjs` | `.codex/hooks.json` -> `node .github/scripts/hook-runtime.mjs` |
| Provider private memory | Disabled (use `.workspace-memory/`) | `autoMemoryEnabled: false` | `generate_memories = false`, `use_memories = false` |
| Profiles / Routing | [harness-routing.json](../config/harness-routing.json) | `.claude/role-projections.json` | `.codex/config.toml` `[profiles.*]` |

## Verification & Limits

- Static config validation (`npm run validate:workspace`) checks syntax, schema versions, 6-role parity, and zero forbidden legacy files; actual provider host loading remains an explicit runtime observation recorded when tested.
- Never copy external staging files or create `.agent/`, `.gemini/`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, or `CODEX.md`.
