---
title: "Prompt Contracts That Fit Their Use"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0052-PLAN-0001"
parent_ids: ["SPEC-0052"]
initial_authorization: "SPEC-0052-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Prompt Contracts That Fit Their Use

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Keep the four contracts and their registered sections, and rewrite their text. Rejected: a separate intake document, because the hook can name the section and one document keeps one owner.

###### Scope

`.agents/prompts/**`, `.agents/skills/git-flow-pr-policy/SKILL.md`, `scripts/harness/native-request-brief.py`, `scripts/harness/dispatch-subagent.sh`, `CLAUDE.md`, `docs/**`, the issued Spec number in the Registry and this package.

##### Constraints

No prohibition, approval gate, stop condition or evidence rule becomes weaker.

###### Risks and Mitigations

- A shorter text could drop a rule. An independent reader compares both versions statement by statement. Owner Governance Architect.

###### Escalation

Stop and ask the project owner when a rule would have to change its meaning.

#### Dependencies

##### Prerequisites

SPEC-0051 is on `main`, because it takes the Spec number before this one.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The prompt contracts and the text that names them fit their use | none | Governance Architect | `.agents/prompts/**`, `.agents/skills/git-flow-pr-policy/SKILL.md`, `scripts/harness/native-request-brief.py`, `scripts/harness/dispatch-subagent.sh`, `CLAUDE.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0052-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0052-TSK-0001](01.tasks/tsk-0001-fit-prompt-contracts.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier text. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0052-PLAN-0001-CHK-0001 | The consumers work and no rule was lost | The test modules and the diff | local Python process and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the test modules of the intake hook, the handoff, the prompt consumers, the commit schema and the workspace paths on Linux, the root router check, and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted `contract-tests` job runs the whole suite on the pull request.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The prompt contracts hold the durable text.

##### Consumer Updates

No consumer outside the write scope needs a change.
