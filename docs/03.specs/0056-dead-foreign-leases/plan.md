---
title: "Dead Leases of Lost Workspaces"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0056-PLAN-0001"
parent_ids: ["SPEC-0056"]
initial_authorization: "SPEC-0056-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Dead Leases of Lost Workspaces

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Drop a dead record of another workspace at admission, by observation alone. Rejected: an expiry time, because a free lock or an expired lease does not prove that work has stopped; and a manual command, because the person who meets the refusal does not know the lost workspace.

###### Scope

`scripts/lib/execution_resources.py`, `tests/template_contract/runtime/test_execution_resources.py`, `scripts/README.md`, `docs/**`: Environment Readiness, the issued Spec number in the Registry, the Stage 03 index and this package.

##### Constraints

The pool stays one for each host user. Admission never signals or removes anything of another workspace.

###### Risks and Mitigations

- A lease that is in use could be dropped, and more than two executions could run. All conditions must hold, and an unreadable path or scope keeps the lease. Owner Platform Engineer.
- A hung systemd manager can hold the pool lock for up to 10 seconds for each dead record of another workspace, and another user of the pool can then fail as busy. Recovery and release already query it under the same lock. The query runs only when the processes of the lease have ended. Owner Platform Engineer.
- An admission that runs in a separate PID namespace and can write the host `/tmp` does not see the processes of the host. The sandboxes of this repository have a `/tmp` of their own or cannot write it, and recovery in the same workspace has the same limit. Owner Platform Engineer.

###### Escalation

Stop and ask the project owner when the pool limit or the recovery of live work would have to change.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Admission drops a lease that left nothing on the host | none | Platform Engineer | `scripts/lib/execution_resources.py`, `tests/template_contract/runtime/test_execution_resources.py`, `scripts/README.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0056-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0056-TSK-0001](01.tasks/tsk-0001-drop-dead-foreign-leases.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0056-PLAN-0001-CHK-0001 | The change works and releases nothing in use | The suite and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the new tests on the earlier and the new code, both parts of the contract suite on Linux, the document validators and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the whole suite.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. Environment Readiness states the recovery rule.

##### Consumer Updates

`scripts/README.md` describes the module.
