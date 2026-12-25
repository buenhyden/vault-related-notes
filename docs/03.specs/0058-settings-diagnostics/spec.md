---
title: "Settings That Show Real Failures"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0058"
initial_authorization: "SPEC-0058-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Settings That Show Real Failures

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The settings tab shows a failure that a user of the panel or the search window would meet, and typing in it no longer sends a request for each keystroke.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002, the related-notes panel and the search modal. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Users of the plugin.

#### Scope

##### In Scope

- The settings tab in `src/main.ts`, and the error text of a failed Qdrant request in `src/core.ts`.
- The tests in `tests/application/`, `README.md` and `CHANGELOG.md`.

##### Out of Scope

- An index button or a write key. The plugin stays read-only.
- A setting for the number of results, a new dependency and a release.

#### Behavior Contract

##### Inputs and Outputs

- `연결 확인` picks one stored note and sends the panel's own requests for it. It reports success only when all of them work. An absent collection is a failure, and an empty or outdated index has its own message.
- `의미 검색 확인` runs the search CLI once and reports the number of results.
- Each check disables its button until it ends.
- Typed text is saved once, on leaving the field, closing the tab or quitting Obsidian. This includes a typed address, account or key.
- An empty field says when a usable environment variable supplies the value, and never shows that value.
- The descriptions name the Qdrant server and the Ollama of this computer, and no private host name.

##### Failure Behavior

A failed Qdrant request shows the HTTP status and the server's reason, at most 200 characters, with the sent credentials masked. A timeout gives a plain sentence. A body that is not JSON gives the status alone. A failed save shows a notice, and closing the tab tries it again.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0058-CHK-0001 | The settings behave as the contract states | The plugin tests | local process and hosted runner | every plugin change | SPEC-0058-VER-0001 |
| SPEC-0058-CHK-0002 | No credential is shown and the plugin stays read-only | The diff against `main` | independent reader | before acceptance | SPEC-0058-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | A test for each behavior in the contract fails on the earlier source and passes now, and `npm run check` and the coverage floors pass | REQ-0001-FR-0002 |
| AC-0002 | An independent review finds no shown credential, no write path, no lost input and no other change of behavior | REQ-0001-FR-0002 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0058-VER-0001 | AC-0001 | The test and coverage runs | integration-test | The Task's Results |
| SPEC-0058-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0058-VER-0001 |
| REQ-0001-FR-0002 | ADR-0029 | AC-0002 | SPEC-0058-VER-0002 |
