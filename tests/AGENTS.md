# AGENTS.md

> Agent route for tests (`tests/`).

- **Owner**: [QA Inspector](../.agents/roles/qa-inspector.md) (reviewed by [Code Reviewer](../.agents/roles/code-reviewer.md))
- **Procedures**: [Obsidian Plugin Testing](../.agents/local/skills/obsidian-plugin-testing/SKILL.md)
- **Scope**: 100% Node 26 ESM tests under `tests/application/`.
- **Verification**: `npm run verify:fast && npm run test:contract && npm run check`
