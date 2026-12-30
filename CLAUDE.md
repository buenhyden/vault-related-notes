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

- Activate the main worktree's `.workspace-env/venv` before committing: the hooks fail on a Python without PyYAML, and they take minutes. The Windows venv has no `python3`, so activating it is not enough: put a `python3` that runs the venv's `python` first on `PATH` before committing or pushing.
- While a commit hook runs, change no file, branch, worktree or other ref in any worktree of this repository; the validation refuses a state that changed.
- CI runs `tests/template_contract` on every pull request; run `python3 scripts/qa/contract-shards.py` locally on Linux or WSL in a login shell.
- Never hand-edit `.claude/agents`, `.claude/skills` or `.codex/agents`; run `python3 scripts/harness/render-provider-projections.py --write`.
- Plugin code is `src/core.ts`, `src/wiki.ts` and `src/main.ts`; `npm run check` runs lint, type check and tests with coverage (Node 26 or later).
- On Windows run repository Python as `.workspace-env/venv/Scripts/python`, and judge `tests/template_contract` on Linux or WSL: some of its fixtures cannot run on Windows.
- A hook that exits 1 does not block the tool call, so after editing `.claude/hooks/**` feed it a sample payload on stdin and check the decision it prints.
