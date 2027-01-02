# Vault Related Notes — Template Feedback Reference

- **Repository Mode**: Derived (`plugin-extension`, TypeScript 7.1 / Node 26 ESM).
- **Local Surfaces Excluded from Upstream Feedback**: `src/`, `styles.css`, `manifest.json`, `esbuild.config.mjs`, `.agents/local/`, `tests/application/core*`, `tests/application/wiki*`, `tests/application/plugin*`.
- **Shared Surfaces Eligible for Feedback**: `.agents/governance/`, `.agents/config/`, `.agents/skills/`, `.claude/`, `.codex/`, `.github/workflows/`, `docs/00.workspace/`, `docs/99.templates/`, `workspace-profile.yaml`, `AGENTS.md`, `CLAUDE.md`.
- **Approval & Data Handling**: Follow [Approval Boundaries](../../../../docs/00.workspace/04.quality/0001-approval-boundaries.md) and [Data Handling](../../../../docs/00.workspace/04.quality/0002-data-handling.md). Never disclose vault paths, private Wiki URLs, tokens, or internal LAN hosts.
