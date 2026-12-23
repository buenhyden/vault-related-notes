---
title: "One Form and One Heading"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Docs Governance"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0050"
initial_authorization: "SPEC-0050-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# One Form and One Heading

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Each document kind has one form, and each document says one thing under one heading.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

The people and agents who read and write the governed documents, and the scripts that generate and validate them.

#### Scope

##### In Scope

- The common document contract, its bindings, its adoption record and its digest.
- The ten second-form templates: eight `ws-*` forms and the two `product-architecture-*` forms.
- The scripts that check, wrap and generate the outer, the bootstrap that rebinds the scope, and their tests.
- The template definitions and the current documents that use them.

##### Out of Scope

- Completed Spec records and the archive keep their text.
- The two outer headings `내용 계약` and `본문과 규칙`, which every reader of the role payload uses to find it.
- The registered sections of each role payload.

#### Behavior Contract

##### Inputs and Outputs

- `본문과 규칙` is the only required H3. The other seven are optional and keep their registered order.
- The check refuses an optional section that is empty, only links to its own document, only repeats the owner and scope of the front matter, or has the meaning of a heading that the payload holds. The contract lists those pairs in `same_meaning_payload_headings`.
- The check skips the archive and the Spec packages whose Tasks are all completed.
- The wrapper writes the payload only. The bootstrap changes the scope in the front matter and leaves authored text alone.
- Stage 02 documents use `AD-####` and `ADR-####`, as the documents and the Registry already do.

##### Failure Behavior

A missing required heading, an unknown H2 or H3, a wrong order, an empty H2 or a refused section is a validation error.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0050-CHK-0001 | The outer needs only its payload heading, and each refused section is reported | Synthetic documents | local Python process | every outer change | SPEC-0050-VER-0001 |
| SPEC-0050-CHK-0002 | No current document or template repeats a heading or its front matter, and each kind has one form | The tracked documents | local Python process | before acceptance | SPEC-0050-VER-0002 |
| SPEC-0050-CHK-0003 | No statement was lost | The diff against `main` | independent reader | before acceptance | SPEC-0050-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Tests show that each optional heading may be absent, and that a missing required heading, a wrong order, an empty H2, a restated front matter and a repeated heading fail | REQ-0001-NFR-0003 |
| AC-0002 | The ten second-form templates are gone with the rules that required them, no template or current document outside the completed Spec records fails the outer check, and the document contracts report no diagnostic | REQ-0001-NFR-0003 |
| AC-0003 | An independent review finds that every rule stated only in a removed section now stands in the payload, unchanged or stricter, and that the authoring rules of the kept templates remain | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0050-VER-0001 | AC-0001 | The outer and refusal tests | contract-test | `tests/template_contract/documents/test_common_document.py`, `tests/template_contract/documents/test_a02b_contract.py` |
| SPEC-0050-VER-0002 | AC-0002 | The document contract report and the A02B outer-section check | contract-test | The Task's Results |
| SPEC-0050-VER-0003 | AC-0003 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0050-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0050-VER-0002 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0003 | SPEC-0050-VER-0003 |
