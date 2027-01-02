# Codex Native Surface (`.codex/`)

- **Root entrypoint**: [AGENTS.md](../AGENTS.md) and folder `AGENTS.md` hierarchy.
- **Config & 2027.01.01 Profiles**: [config.toml](./config.toml) disables native memories (`generate_memories = false`, `use_memories = false`) and configures 4-tier `[profiles.*]` (`gpt-6.3-astra` / `gpt-6.2-sol` / `gpt-6.1-terra` / `gpt-6-luna`).
- **Role Adapters (6 lean)**: `.codex/agents/*.toml` mapped via [role-projections.json](./role-projections.json).
- **Hooks**: [hooks.json](./hooks.json) routes `SessionStart`, `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `PreCompact`, and `Stop` to Windows-native `node .github/scripts/hook-runtime.mjs`.
