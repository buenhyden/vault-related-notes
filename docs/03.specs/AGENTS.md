# AGENTS.md

> Agent route for Stage 03 active change specifications (`docs/03.specs/`).

- **Owner**: [Frontend Engineer](../../.agents/roles/frontend-engineer.md) (reviewed by [Code Reviewer](../../.agents/roles/code-reviewer.md))
- **Procedures**: [Spec-Driven SDLC](../../.agents/skills/spec-driven-sdlc/SKILL.md), [Change Review](../../.agents/skills/change-review/SKILL.md)
- **Requirements**: Every active bundle includes `spec.md`, `design.md` (replaces abolished top-level `docs/02.architecture/`), `plan.md`, and 8-field atomic `tasks.md` (wildcard `**/*` prohibited). Completed specs retire via R2 `git-history-only`.
- **Verification**: `npm run validate:workspace && npm run docs:upkeep`
