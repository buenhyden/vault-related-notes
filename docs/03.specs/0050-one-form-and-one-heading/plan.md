---
title: "One Form and One Heading"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Docs Governance"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0050-PLAN-0001"
parent_ids: ["SPEC-0050"]
initial_authorization: "SPEC-0050-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# One Form and One Heading

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Change the contract and its readers first, then the templates and documents. Rejected: removing the Korean outer altogether, because the readers of the role payload, the native definitions and every completed record find the payload through it; the owner asked for the redundant slots and the headings with the same meaning.

###### Scope

`docs/99.templates/**`, `scripts/**`, `tests/**`, the governed documents under `docs/**`, `.agents/**`, the root `README.md`, `.claude/README.md`, `.codex/README.md`, `.github/repository-surface.md`, the issued Spec number in the Registry and this package.

##### Constraints

Completed Spec records keep their bytes. No prohibition, approval gate or stop condition becomes weaker.

###### Risks and Mitigations

- A removed section could have held a rule that stands nowhere else. Each appended section is compared with the English body before it goes, its own rules move there, and an independent reader checks the diff. Owner Docs Governance.
- A derived project could lose the scope rebind. The bootstrap tests keep it. Owner Docs Governance.

###### Escalation

Stop and ask the project owner when a rule would have to change its meaning.

#### Dependencies

##### Prerequisites

SPEC-0048 and SPEC-0049 are completed on `main`, because the check skips completed packages only.

##### Shared Resources

The Registry: its adoption record and the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The contract and its readers need only the payload heading and refuse repeated sections | none | Docs Governance | `docs/99.templates/**`, `scripts/**`, `tests/**` | AC-0001 | SPEC-0050-PLAN-0001-CHK-0001 |
| WU2 | One form for each kind, and no repeated section in a template or current document | WU1 | Docs Governance | `docs/**`, `.agents/**`, READMEs, `.github/repository-surface.md` | AC-0002; AC-0003 | SPEC-0050-PLAN-0001-CHK-0002 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0050-TSK-0001](01.tasks/tsk-0001-merge-forms-and-headings.md) |
| WU2 | [SPEC-0050-TSK-0001](01.tasks/tsk-0001-merge-forms-and-headings.md) |

##### Dependency Edges

WU2 waits for WU1, because the validators reject the shorter outer until WU1 is in place.

###### Change and Rollback

One revert commit restores the contract, its readers and the documents together. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0050-PLAN-0001-CHK-0001 | The outer rule holds | Synthetic documents | local Python process | after WU1 | Task Results |
| SPEC-0050-PLAN-0001-CHK-0002 | Documents are valid and lost no statement | The changed documents and the diff | local Python process and independent reader | after WU2 | Task Results |

##### Selected Checks

CHK-0001 runs the contract test modules that read the outer, on Linux. CHK-0002 runs the document contracts, the link check and the transition check, and an independent read-only review of the diff.

##### Evidence Plan

Record the results in the Task. The commit-stage validation runs with the commit, and the hosted `contract-tests` job runs the whole suite on the pull request.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The common document contract and the Template Catalog already state the durable rule.

##### Consumer Updates

No consumer outside the write scope needs a change.
