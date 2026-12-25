---
title: "Smaller Panel Responses"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0059"
initial_authorization: "SPEC-0059-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Smaller Panel Responses

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The related-notes panel receives vectors only for the notes that it shows, so the Qdrant server sends much less data for each opened note. The list and the graph stay the same.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002, the related-notes panel and the search modal. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Users of the plugin.

#### Scope

##### In Scope

- The panel request in `src/core.ts`.
- The tests in `tests/application/` and `CHANGELOG.md`.

##### Out of Scope

- The Qdrant server, its route list and its storage.
- The search CLI and the search window.
- A new dependency, a cache service and a release.

#### Behavior Contract

##### Inputs and Outputs

- The candidate query asks for the same chunks and text as before, without vectors.
- A second request to `/points` reads the vectors of the best chunk of each shown note, at most 10.
- The second request is skipped when fewer than two notes are shown, because a graph line needs two notes.
- The notes, their order, text and scores, and the graph lines equal those of one request with all vectors.
- `연결 확인` sends the same requests as the panel, so it covers the second request when the note that it picks has at least two notes to show.

##### Failure Behavior

A point that is gone between the two requests loses its graph lines, and its note stays in the list. A failed second request is a failed lookup, as any failed request of the panel.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0059-CHK-0001 | The panel behaves as the contract states | The plugin tests | local process and hosted runner | every plugin change | SPEC-0059-VER-0001 |
| SPEC-0059-CHK-0002 | The plugin stays read-only and shows the same notes | The diff against `main` | independent reader | before acceptance | SPEC-0059-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | A test for each behavior in the contract fails on the earlier source and passes now, and `npm run check` and the coverage floors pass | REQ-0001-FR-0002 |
| AC-0002 | An independent review finds no write path, no lost note or line and no other change of behavior | REQ-0001-FR-0002 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0059-VER-0001 | AC-0001 | The test and coverage runs | integration-test | The Task's Results |
| SPEC-0059-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0059-VER-0001 |
| REQ-0001-FR-0002 | ADR-0029 | AC-0002 | SPEC-0059-VER-0002 |
