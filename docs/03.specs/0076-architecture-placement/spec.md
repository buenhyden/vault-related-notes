---
title: "Architecture Placement"
version: "0.1.2"
type: "sdlc/spec"
status: "approved"
owner: "System Architect"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0076"
initial_authorization: "SPEC-0076-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Architecture Placement

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

A reader finds the structure that exists now in one folder and the designs that are not implemented yet in another, and no document states the same thing in both.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0003 (documents). The plugin does not change.

##### Consumers

Contributors, the Claude and Codex agents, and the checks that read architecture documents.

#### Scope

##### In Scope

- The rule that places architecture documents, and the order in which the meaning of an implemented design moves.
- A form for decisions of the current structure, `WS-ADR-####`.
- The checks that read architecture documents, which accept the current structure in `docs/00.workspace/02.architecture/`.
- The move of the five existing documents of `docs/02.architecture/`, and their deletion.

##### Out of Scope

- The code of the plugin, which does not change.
- The text and the links of finished Spec Packages.
- The rules of other repositories.

#### Behavior Contract

##### Inputs and Outputs

- `docs/02.architecture/` holds only designs that are not implemented yet.
- `docs/00.workspace/02.architecture/01.descriptions/` holds one baseline description of the plugin and the descriptions of the work environment.
- The Adoption Boundaries of the baseline description name the owners of each requirement; the Requirement's Verification Links repeat them.
- A finished Spec Package keeps the number of a moved design, and `scripts/lib/policy_paths.py` maps it to the current document.

##### Failure Behavior

The document checks report an owner that is not current, two descriptions that both name owners, a `WS-ADR` number that differs from its file, and a requirement whose owner table is gone. A Spec that is still open cannot cite the number of a moved design.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0076-CHK-0001 | The checks accept the current structure as an owner and refuse a wrong or lost one | Synthetic and live documents | local process and hosted runner | every change in this package | SPEC-0076-VER-0001 |
| SPEC-0076-CHK-0002 | No valid meaning of the five documents is lost and none contradicts the code | The five documents, the new documents and the code | independent reader | the move and the deletion | SPEC-0076-VER-0002; SPEC-0076-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The policies, guides, forms and checks place designs that are not implemented yet in Stage 02 and the current structure in Stage 00, and the checks refuse a wrong owner, number or lost table | REQ-0001-FR-0003 |
| AC-0002 | Each valid statement of the five documents is in a current document, matches the implementation and has one owner; the five documents are gone from the tree and no link is broken | REQ-0001-FR-0003 |
| AC-0003 | What the last work unit adds to AC-0002, stated on purpose a second time so that its Task decides it: the owners of the requirements and every remaining valid statement are in a current document, the five documents are gone from the tree and no link is broken | REQ-0001-FR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0076-VER-0001 | AC-0001 | The contract tests before and after the change | behavior-test | The Task's Results |
| SPEC-0076-VER-0002 | AC-0002 | An independent comparison of the old and new documents with the code, and the link check | manual-review | The Task's Results |
| SPEC-0076-VER-0003 | AC-0003 | An independent comparison of the five documents with the tree without them, the contract tests and the link check | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0003 | WS-AD-0003 | AC-0001 | SPEC-0076-VER-0001 |
| REQ-0001-FR-0003 | WS-AD-0003 | AC-0002 | SPEC-0076-VER-0002 |
| REQ-0001-FR-0003 | WS-AD-0003 | AC-0003 | SPEC-0076-VER-0003 |
