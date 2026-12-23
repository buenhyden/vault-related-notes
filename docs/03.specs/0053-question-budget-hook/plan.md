---
title: "Question Budget Enforced by Hooks"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0053-PLAN-0001"
parent_ids: ["SPEC-0053"]
initial_authorization: "SPEC-0053-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Question Budget Enforced by Hooks

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Call the existing ledger from one shared script. Rejected: a separate hook for each provider, because only the payload and the output differ; and one budget for each prompt, because the policy carries the budget across sessions and providers.

###### Scope

`scripts/harness/runtime-guard.py`, `scripts/lib/question_budget.py`, `scripts/validation/runtime_contracts.py`, `scripts/validation/hook_contracts.py`, `scripts/validation/workspace_constants.py`, `.claude/**`, `.codex/**`, `.agents/**`, `tests/template_contract/runtime/**`, `scripts/README.md`, `docs/**`, the issued Spec number in the Registry and this package.

##### Constraints

No approval rule, prohibition or existing hook becomes weaker.

###### Risks and Mitigations

- A long task could run out of questions. The reason tells the agent to use defaults and to leave unapproved actions undone. Owner Governance Architect.
- An agent that starts a new branch gets a new budget. The hook cannot tell a new task from a renamed one, so this limit is recorded. Owner Governance Architect.
- Parallel agents could lose a reservation. A lock covers each read and write.

###### Escalation

Stop and ask the project owner when the limit or its scope would have to change.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The question tools of the three providers call the ledger | none | Governance Architect | `scripts/harness/runtime-guard.py`, `scripts/lib/question_budget.py`, `scripts/validation/runtime_contracts.py`, `scripts/validation/hook_contracts.py`, `scripts/validation/workspace_constants.py`, `.claude/**`, `.codex/**`, `.agents/**`, `tests/template_contract/runtime/**`, `scripts/README.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0053-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0053-TSK-0001](01.tasks/tsk-0001-wire-question-budget.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier text. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0053-PLAN-0001-CHK-0001 | The hook counts correctly and weakens no rule | The test modules and the diff | local Python process and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the test modules of the guard, the ledger, the hook contract, the folder-router hook, the Antigravity hooks, session capture, the memory lifecycle and the workspace paths on Linux, and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted `contract-tests` job runs the whole suite on the pull request.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. Provider Support describes the hook.

##### Consumer Updates

No consumer outside the write scope needs a change.
