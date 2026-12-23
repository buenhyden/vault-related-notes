---
title: "Guard Reading of cmd Scripts"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0051-PLAN-0001"
parent_ids: ["SPEC-0051"]
initial_authorization: "SPEC-0051-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Guard Reading of cmd Scripts

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Add one reading of the script beside the existing ones. Rejected: a full `cmd` parser, because the guard reads plain forms only and the added reading covers the reproduced cases.

###### Scope

`.claude/hooks/git-delivery-guard.py`, `tests/template_contract/runtime/test_git_delivery_guard.py`, the issued Spec number in the Registry, the Spec index and this package.

##### Constraints

No verdict becomes weaker.

###### Risks and Mitigations

- The added reading could stop harmless work. The test holds harmless `cmd` scripts too. Owner Governance Architect.

###### Escalation

Stop and ask the project owner when a fix would change one of the two limits.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The guard reads `cmd` scripts as `cmd` does | none | Governance Architect | `.claude/hooks/git-delivery-guard.py`, `tests/template_contract/runtime/**`, `docs/**` | AC-0001; AC-0002 | SPEC-0051-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0051-TSK-0001](01.tasks/tsk-0001-read-cmd-quoting.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier guard. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0051-PLAN-0001-CHK-0001 | The guard denies the reproduced forms and no verdict became weaker | Sample payloads and the diff | local Python process and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the guard test module on Linux, the new test against the earlier guard, and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted `contract-tests` job runs the whole suite on the pull request.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The guard's code and tests hold the behavior.

##### Consumer Updates

No consumer outside the write scope needs a change.
