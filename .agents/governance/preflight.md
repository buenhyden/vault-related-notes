---
title: "Preflight Checklist"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
---
# Preflight Checklist

1. Confirm clean Git state, feature branch / `.worktrees/` isolation, and 2B-R1 layout compliance (`npm run verify:fast -- --layout-only`).
2. Clarify any ambiguous user requirement without artificial question caps and record a `request-brief` (`RB-YYYYMMDD-SEQ.md`) with `Tier 0-3` risk rating.
3. For spec-driven multi-step changes, verify atomic `tasks.md` defines all 8 required fields (`Status`, `Risk Tier`, `Depends On`, `Design Ref`, `Context Inputs`, `Allowed Touch Paths` without `**/*`, `Deterministic Verify Command`, `Done Criteria`).
4. Confirm sensitive mutations (`Require Approval`) hold for explicit human authorization and never attempt `Hard Deny` actions.
