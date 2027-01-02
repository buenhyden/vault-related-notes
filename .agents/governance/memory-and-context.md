---
title: "Memory, Sessions, and 3-Folder Runtime"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Memory, Sessions, and 3-Folder Runtime

Machine-readable contract: [shared-memory-contract.json](../config/shared-memory-contract.json).

## 3-Folder Separation (Replaces Legacy `.workspace/`)

1. **`.workspace-tmp/` (Transient Scratch — Deleted on Stop)**: Created on demand during execution for large tool output offloading or inter-session `herdr` packets; deleted completely (files AND directory) by `.github/scripts/clean-workspace-tmp.mjs` on Stop and verified by `npm run verify:fast -- --strict-clean`.
2. **`.workspace-memory/` (Shared Memory SSOT — 9 Targets)**:
   - Provider-native memory bridge (private auto-memory disabled across all providers)
   - Shared store (`shared/`), secret-redacted captures (`captures/`), conversation-context promotion gate, legacy `.workspace/` migration block, local diagnostics index (`diagnostics/`), compaction handoff summaries (`handoffs/`, `<= 2,000` tokens), verified project facts (`facts/`), and Stage 90 audit/eval links (`docs/90.references/`).
3. **`.workspace-sessions/` (Session Runtime — 6 Pillars)**:
   - Physical separation from tracked work files, role-scoped RBAC, CWD/worktree path guard, structured 80%-context compaction preserving constraints/decisions/open bugs/active `request-brief`, heartbeat/TTL stale lock recovery (`locks/`), and disk-backed instant resume (`briefs/RB-YYYYMMDD-SEQ.md`, `otel-trace.jsonl`, `stop-heal-state.json`).
