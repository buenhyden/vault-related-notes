---
title: "Visible Hidden Characters"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0070"
initial_authorization: "SPEC-0070-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Visible Hidden Characters

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Let the user see characters in a note's title, path, heading or excerpt that would otherwise be invisible.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002 (the related notes panel and semantic search) and REQ-0001-NFR-0001 (security: text that hides or reorders itself is shown as it is stored).

##### Consumers

Users of the panel, the graph and the semantic search.

#### Scope

##### In Scope

- `core.visible` and `core.place` in `src/core.ts`, and their use wherever `src/main.ts` shows a title, path, heading, excerpt, folder name, panel message or search error.
- Unit and view tests, `README.md` and `CHANGELOG.md`.

##### Out of Scope

- A version bump and a release; the change ships with the next version.
- Notices: they repeat a copied link as it was copied, or an error of a settings or index action.
- Search and filter input, which match the original text.
- Look-alike letters, and changing the text of a note.

#### Behavior Contract

##### Inputs and Outputs

- A control character, a character that Unicode lets a program ignore on display (zero-width, direction, variation selectors, tags, Hangul fillers), a line or paragraph separator, an annotation mark or a blank Braille cell is shown as `[U+` code `]` with at least four hexadecimal digits.
- Tab, line breaks, and the joiner and variation selectors inside an emoji are not changed. An excerpt still folds white space, including line and page breaks, to one space first.
- Links, the opened path, drag data, sorting and filtering use the original text.

##### Failure Behavior

The rule has no failure path. A flag emoji made of tag characters shows their codes, because the same characters can hide text.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0070-CHK-0001 | No hidden character reaches the screen unseen | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0070-VER-0001 |
| SPEC-0070-CHK-0002 | Links keep the original text and the plugin checks pass | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0070-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | In the list, the graph, the inspector and the search, a title, path, heading and excerpt with a hidden character show its code, in labels for assistive technology too; the tests fail before the change and pass after it | REQ-0001-FR-0002 |
| AC-0002 | The opened path and the copied link keep the original text, no dependency is added, and `npm run check` passes | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0070-VER-0001 | AC-0001 | Unit test of the rule and view test of the built plugin | behavior-test | The Task's Results |
| SPEC-0070-VER-0002 | AC-0002 | The plugin check run | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0070-VER-0001 |
| REQ-0001-NFR-0001 | ADR-0029 | AC-0002 | SPEC-0070-VER-0002 |
