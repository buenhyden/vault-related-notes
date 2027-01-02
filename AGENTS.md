# AGENTS.md

> Common vendor-neutral agent entrypoint for Antigravity, Claude, and Codex (`schema_version: 2027.01.3`).

`Vault Related Notes` is a read-only Obsidian desktop plugin (`isDesktopOnly: true`, TypeScript 7.1, Node 26 ESM, 0 runtime dependencies, `main.js <= 150 KiB`) that displays related notes and semantic search results from a read-only Wiki HTTPS API.

## Layout & Policy Boundaries (2B-R1)

- **Allowed AI directories (strict 3-dir limit)**: `.agents/` (common SSOT + `.agents/local/` repo overlay), `.claude/`, `.codex/`. Forbidden: `.agent/`, `.gemini/`, `.cursor/`, `.windsurf/`, `.workspace/`, top-level `docs/02.architecture/`.
- **Allowed instruction Markdown files (strict 2-file limit)**: `AGENTS.md`, `CLAUDE.md`. Forbidden: `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md`.
- **3-Folder Runtime**: `.workspace-tmp/` (deleted including the folder on Stop/completion), `.workspace-memory/` (shared memory SSOT), `.workspace-sessions/{id}/briefs/RB-YYYYMMDD-SEQ.md` (unlimited per-request clarification briefs + `otel-trace.jsonl`).
- **Workspace Profile**: [workspace-profile.yaml](./workspace-profile.yaml) (`plugin-extension` + `ts-node`, 100% TypeScript / Node 26 ESM, 0 foreign Python/Bash scripts).

## Instruction Precedence & Routing

- Load [bootstrap](.agents/governance/bootstrap.md), check [approval boundaries](docs/00.workspace/04.quality/0001-approval-boundaries.md), and select one of the 6 active [canonical roles](.agents/roles/README.md).
- Select an applicable [common skill](.agents/skills/README.md) or [local Obsidian skill](.agents/local/README.md) and read its `SKILL.md` before use.
- Check 2027.01.01 4-tier routing, bounded Stop self-healing (`<=2` retries, failure-hash halt, `<=15s`), `anti_tamper` evaluator gate, and 4-axis budgets in [harness-routing.json](.agents/config/harness-routing.json).
- Before editing inside a subdirectory (`src/`, `tests/`, `docs/`), read the closest folder `AGENTS.md`.
- Provider-specific adapters live in [Claude surface](.claude/README.md) and [Codex surface](.codex/README.md).

## High-Autonomy Security & Merge Rules

- **Auto-Allow**: Routine read/edit/test/format/lint, feature branches & `.worktrees/`, `git commit`, non-force `git push`, `gh pr create`/`edit`/`review`, `.workspace-tmp/` cleanup, scoped Git-tracked `git rm`, and 4-gate **Guarded Autonomous Merge** (`verify:fast` PASS + independent evaluator `VERDICT: PASS` + CI PASS + 0 conflicts).
- **Require Approval (Hold)**: Guardrail self-modification, untracked/out-of-scope/bulk (>10) non-temp deletions, `git reset --hard` / `git clean` / `git remote` / `gh repo edit`, release tags (`git tag`, `gh release`), and irreversible production/external mutations.
- **Hard Deny (exit 2)**: Secret/credential access (`.env*` except `.env.example`, `secrets/**`, `*.pem`, `*.key`, `~/.ssh`, `~/.aws`), destructive `rm -rf` / `Remove-Item`, `git push --force`, `--no-verify`, direct push/deletion on `main`/`dev`, `gh pr merge --admin`, DB `DROP`/`TRUNCATE`.

## Native Commands (100% Node 26 ESM)

| Purpose | Command |
| --- | --- |
| Fast dev loop (<5s, layout exit-2 + oxfmt + oxlint + incremental tsc + unit) | `npm run verify:fast` |
| Strict clean check (fails exit 2 if `.workspace-tmp/` remains) | `npm run verify:fast -- --strict-clean` |
| Full local quality gate (lint + typecheck + coverage floors + secret scan + workspace validation) | `npm run check` |
| Plugin contract & Golden Eval suite | `npm run test:contract` |
| PR diff coverage & high-severity security audit | `npm run test:coverage:diff` / `npm run audit:high` |
| Doc hygiene audit (`docs-upkeep` / `doc-hygiene-auditor`) | `npm run docs:upkeep` |
| Periodic weekly request codification review | `npm run harness:codify` |
| Install native Node Git hooks (`.githooks/`) | `npm run hooks:install` |

Exit `0` passes; any non-zero exit or `NOT_RUN` blocks completion under [postflight](docs/00.workspace/04.quality/0004-postflight.md).
