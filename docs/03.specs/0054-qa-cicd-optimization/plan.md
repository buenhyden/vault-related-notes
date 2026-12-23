---
title: "QA and CI/CD Without Gaps or Repeats"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0054-PLAN-0001"
parent_ids: ["SPEC-0054"]
initial_authorization: "SPEC-0054-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# QA and CI/CD Without Gaps or Repeats

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Close the pull request gap with the existing hooks and shorten the two slow routes. Rejected: a new required job, because the server settings would have to change; a cache between runs, because an earlier PASS is no evidence for a new input; and fewer contract tests on a pull request, because the project owner chose the whole suite.

###### Scope

`.github/**`, `scripts/**`, `tests/**`, `docs/**`, `README.md`, `CONTRIBUTING.md`, the issued Spec number in the Registry and this package.

##### Constraints

No required check, prohibition or approval rule becomes weaker. The names of the three required status checks stay the same.

###### Risks and Mitigations

- A reused read could be stale. Only reads that a full commit SHA pins are kept, and tests cover moving names and failures. Owner Governance Architect.
- A narrower high-risk list could hide a risky change. The label is a hint, and the Task's Review risk decides the review. Owner Governance Architect.
- A pull request controls the hook configuration that it runs. The job has a read-only token and keeps no checkout credentials, as the other pull request jobs do. Owner Governance Architect.

###### Escalation

Stop and ask the project owner when a required check or a server setting would have to change.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The gates, the runner, the reuse and the documents follow the Spec | none | Governance Architect | `.github/**`, `scripts/**`, `tests/**`, `docs/**`, `README.md`, `CONTRIBUTING.md` | AC-0001; AC-0002 | SPEC-0054-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0054-TSK-0001](01.tasks/tsk-0001-optimize-qa-cicd.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier workflows and scripts. The issued Spec number stays used, and the new repository labels can stay.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0054-PLAN-0001-CHK-0001 | The gates work and lose nothing | The suite, the validators and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs both parts of the contract suite on Linux, `npm run check`, the delivery validators, the three scanners, and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the changed workflows.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. CI/CD Workflow and Git Workflow describe the checks.

##### Consumer Updates

No consumer outside the write scope needs a change.
