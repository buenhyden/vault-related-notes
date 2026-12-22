---
title: "Document Form Deduplication"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Docs Governance"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0049"
initial_authorization: "SPEC-0049-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Document Form Deduplication

## 문서 개요

### 책임과 적용 범위

It owns the observable result. The [Plan](plan.md) owns the order of work and the [Task](01.tasks/tsk-0001-optional-outer-sections.md) owns the execution record.

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

A document says each thing once. Its common outer holds a section only when that section adds something to the role payload.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

The people and agents who read and write the governed documents, and the scripts that generate and validate them.

#### Scope

##### In Scope

- The common document contract, its bindings, its adoption record and its digest.
- The scripts that check, wrap and generate the outer, and their tests.
- The template definitions and the current documents that use them.

##### Out of Scope

- Completed Spec records: SPEC-0042 and SPEC-0045 to SPEC-0047 keep their text.
- SPEC-0048, whose outer sections hold their own text.
- The registered sections of each role payload, such as Paths with its Documents index. They are a different contract, and their titles do not repeat.

#### Behavior Contract

##### Inputs and Outputs

- `책임과 적용 범위` and `본문과 규칙` stay required.
- The other six H3 headings are optional. A heading that is present keeps its registered order.
- An H2 is present only with at least one of its H3 headings.
- A document that is valid under 1.1.1 has a valid heading order under 1.2.0.
- The A02B check refuses an optional section that is empty or holds only links to its own headings, with or without a label the 1.1.1 wrapper generated, except in the archive and in completed Spec packages.
- The wrapper writes no section that only links to the payload.

##### Failure Behavior

A missing required heading, an unknown H2 or H3, a wrong order or an empty H2 is a document contract error, as before.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0049-CHK-0001 | The outer accepts absent optional headings and nothing else | Synthetic documents | local Python process | every outer change | SPEC-0049-VER-0001 |
| SPEC-0049-CHK-0002 | No current document has a pointer-only outer section | The tracked documents | local Python process | before acceptance | SPEC-0049-VER-0002 |
| SPEC-0049-CHK-0003 | No statement was lost | The diff against `main` | independent reader | before acceptance | SPEC-0049-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Tests show that each optional heading may be absent and that a missing required heading, a wrong order and an empty H2 fail | REQ-0001-NFR-0003 |
| AC-0002 | No template and no current document outside the completed Spec records has an outer section that only links to its own payload, and the document contracts report no diagnostic | REQ-0001-NFR-0003 |
| AC-0003 | An independent review finds that every removed section held only a link, a label or a generic authoring comment, or that its form-specific guidance moved unchanged to a kept section | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0049-VER-0001 | AC-0001 | The outer tests | contract-test | `tests/template_contract/documents/test_common_document.py` |
| SPEC-0049-VER-0002 | AC-0002 | The document contract report and the A02B pointer-section check | contract-test | The Task's Results |
| SPEC-0049-VER-0003 | AC-0003 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0049-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0049-VER-0002 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0003 | SPEC-0049-VER-0003 |
