---
title: "<Atomic Task Title>"
version: "1.0.0"
type: "spec/task"
status: "draft"
owner: "Frontend Engineer"
updated: "YYYY-MM-DD"
artifact_id: "TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "spec"}
---
# <Atomic Task Title>

## Task Contract (8 Required Atomic Fields)

- **Status**: `pending`
- **Risk Tier**: `Tier 1`
- **Depends On**: `none`
- **Design Ref**: `docs/03.specs/<bundle>/design.md#<section-anchor>`
- **Context Inputs**: `<minimal read-only file paths>`
- **Allowed Touch Paths**: `<explicit file or directory paths; blanket wildcard globs are prohibited>`
- **Deterministic Verify Command**: `npm run verify:fast && npm run test:contract`
- **Done Criteria**: `<objective, verifiable completion criteria>`

## Implementation Notes & Verification Evidence

- Record executed commands, PASS/FAIL/NOT_RUN outcomes, and independent `code-reviewer` verdict (`VERDICT: PASS`).
