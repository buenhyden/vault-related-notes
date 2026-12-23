---
title: "Document Form Deduplication"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Docs Governance"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0049-PLAN-0001"
parent_ids: ["SPEC-0049"]
initial_authorization: "SPEC-0049-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Document Form Deduplication

## 문서 개요

### 책임과 적용 범위

It orders the work of [SPEC-0049](spec.md). What counts as done stays in the Spec, and the results go to the Task.

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Change the contract and its readers first, then the templates and documents, because an outer without the optional headings is invalid until then. Rejected: removing the six headings from the contract, because three current documents hold real text under them and every completed Spec record would become invalid.

###### Scope

`docs/99.templates/**`, `scripts/**`, `tests/**`, the governed documents under `docs/**`, `.agents/**`, `.claude/README.md`, `.codex/README.md`, `.github/repository-surface.md`, the issued Spec number in the Registry and this package.

##### Constraints

Completed Spec records keep their bytes. The role payload stays as it is, except where a document states the outer rule, the contract edition, a validator's scope or the package index.

###### Risks and Mitigations

- A removed section could have held a statement: the migration removes a section only when its whole text is a link list to local anchors or a template comment, and an independent reader checks the diff. Owner Docs Governance.

###### Escalation

Stop and ask the project owner when a section with its own text would have to go.

#### Dependencies

##### Prerequisites

SPEC-0048 is on `main`, because both changes edit the same documents.

##### Shared Resources

The Registry: its adoption record and the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The contract and its readers accept absent optional headings | none | Docs Governance | `docs/99.templates/**`, `scripts/**`, `tests/**` | AC-0001 | SPEC-0049-PLAN-0001-CHK-0001 |
| WU2 | Templates and current documents lose the pointer-only sections | WU1 | Docs Governance | `docs/**`, `.agents/**`, provider READMEs, `.github/repository-surface.md` | AC-0002; AC-0003 | SPEC-0049-PLAN-0001-CHK-0002 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0049-TSK-0001](01.tasks/tsk-0001-optional-outer-sections.md) |
| WU2 | [SPEC-0049-TSK-0001](01.tasks/tsk-0001-optional-outer-sections.md) |

##### Dependency Edges

WU2 waits for WU1, because the validators reject the shorter outer until WU1 is in place.

###### Change and Rollback

One revert commit restores the contract, its readers and the documents together. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0049-PLAN-0001-CHK-0001 | The outer rule holds | Synthetic documents | local Python process | after WU1 | Task Results |
| SPEC-0049-PLAN-0001-CHK-0002 | Documents are valid and lost no statement | The changed documents and the diff | local Python process and independent reader | after WU2 | Task Results |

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
