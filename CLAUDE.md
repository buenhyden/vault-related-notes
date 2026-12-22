# CLAUDE.md

> Thin Claude runtime shim.

## Runtime Route

@AGENTS.md
@.agents/governance/bootstrap.md
@docs/00.workspace/04.quality/0001-approval-boundaries.md

Read [bootstrap](.agents/governance/bootstrap.md) and
[approval boundaries](docs/00.workspace/04.quality/0001-approval-boundaries.md), select a
[canonical role](.agents/roles/README.md), and read an applicable
[common Skill](.agents/skills/README.md). Resolve forms through the
Stage 99 Registry (`docs/99.templates/registry.json`).
Use the [Claude native surface](.claude/README.md) for provider differences.

The Stage 00 policy plane, `docs/00.workspace/` with `.agents/`,
remains the common policy authority. Claude settings and hooks are
provider-local. Follow [postflight](docs/00.workspace/04.quality/0004-postflight.md) for
final-input verification and handoff evidence.

- Activate the main worktree's `.workspace-env/venv` before committing: the hooks fail on a Python without PyYAML, and they take minutes.
- CI runs `tests/template_contract` on every pull request; run `python3 scripts/qa/contract-shards.py` locally on Linux or WSL in a login shell.
- Never hand-edit `.claude/agents`, `.claude/skills` or `.codex/agents`; run `python3 scripts/harness/render-provider-projections.py --write`.
