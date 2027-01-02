---
title: "Agent Handoff and Request Brief Prompt"
version: "3.0.0"
type: "governance/prompt"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Agent Handoff and Request Brief

Record every substantive request brief at `.workspace-sessions/{session_id}/briefs/RB-YYYYMMDD-SEQ.md` (unlimited clarifications per request; no 5-question cap):

- `brief_id`, `session_id`, `provider`, `risk_tier` (`Tier 0-3`), `autonomy_mode`, `budgets`
- **Goal & Non-Goals**
- **Clarification Log**
- **Allowed Touch Paths & Forbidden Paths**
- **Deterministic Done Criteria** (`npm run verify:fast`, `npm run check`, `npm run test:contract`)
- **Codification Candidate**: `- codification_theme: <optional recurring pattern>`
