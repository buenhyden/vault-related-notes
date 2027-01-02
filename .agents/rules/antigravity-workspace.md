# Antigravity Workspace Rule

- Always read root `AGENTS.md` and `workspace-profile.yaml` before modifying files.
- Before editing inside any governed directory (`src/`, `tests/`, `docs/`), read the closest folder `AGENTS.md` on the target path.
- Enforce 2B-R1 strict layout: ONLY `.agents/`, `.claude/`, `.codex/` directories and ONLY `AGENTS.md`, `CLAUDE.md` instruction files; NEVER create `.agent/`, `.gemini/`, `.cursor/`, `.windsurf/`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md`, `.workspace/`, or top-level `docs/02.architecture/`.
- Follow `.agents/config/interaction-policy.json` (`3.0.0`, unlimited per-request clarification briefs under `.workspace-sessions/{id}/briefs/RB-YYYYMMDD-SEQ.md`) and `.agents/config/shared-memory-contract.json` (`3.0.0`, 3-folder split `.workspace-tmp/`, `.workspace-memory/`, `.workspace-sessions/`).
- Delete `.workspace-tmp/` (files AND directory) before finishing any task (`npm run clean:tmp`).
- Use 100% TypeScript / Node 26 ESM tools (`npm run verify:fast`, `npm run check`, `npm run test:contract`, `npm run docs:upkeep`); never introduce foreign Python or Bash scripts.
