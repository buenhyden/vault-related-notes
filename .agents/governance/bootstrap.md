---
title: "Agent Bootstrap"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Agent Bootstrap

1. **Authority Order**: Current user instruction -> `workspace-profile.yaml` -> Stage 00 policies (`docs/00.workspace/`, Korean) -> `.agents/` AI harness rules (English) -> closest folder `AGENTS.md`.
2. **Strict Layout Invariant (2B-R1)**: Only `.agents/`, `.claude/`, `.codex/` directories and only `AGENTS.md`, `CLAUDE.md` instruction files are permitted. Any forbidden legacy path fails with exit code `2` in `PreToolUse` and `npm run verify:fast`.
3. **Unlimited Per-Request Clarification**: Clarify ambiguous requirements before mutating files and record a `request-brief` at `.workspace-sessions/{session_id}/briefs/RB-YYYYMMDD-SEQ.md` with explicit `Tier 0-3` risk classification (`.agents/config/interaction-policy.json`).
4. **3-Folder Runtime Hygiene**: Keep transient scratch strictly in `.workspace-tmp/` (deleted including the folder on Stop via `npm run clean:tmp`), durable facts/handoffs in `.workspace-memory/`, and per-session briefs/locks/OTel traces in `.workspace-sessions/`.
5. **100% Native Node 26 ESM Execution**: Verify changes using `npm run verify:fast`, `npm run test:contract`, `npm run check`, and `npm run docs:upkeep`. Never introduce foreign Python or Bash scripts.
