---
title: "Wiki Search Source"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0071"
initial_authorization: "SPEC-0071-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Wiki Search Source

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Let the user take related notes and semantic search from the Wiki instead of the vault's own Qdrant index, and compare the two, without changing anything for a user who does not choose it.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0007 (the source setting), REQ-0001-FR-0002 (the current behavior stays), REQ-0001-NFR-0001 (security) and REQ-0001-NFR-0002 (data). The decision is [ADR-0031](../../02.architecture/02.decisions/0031-wiki-search-source.md).

##### Consumers

Users of the panel, the graph and the semantic search who have access to the Wiki.

#### Scope

##### In Scope

- `src/wiki.ts`, the source setting and its wiring in `src/main.ts` and `src/core.ts`.
- Unit and view tests on made-up answers.
- The requirement, the decision, the architecture description, `README.md` and `CHANGELOG.md`.

##### Out of Scope

- Removing the Qdrant source, the CLI or the index update.
- Making the Wiki the default, a version bump and a release.
- Deploying the Wiki, registering the vault, opening the gateway and issuing a token.
- The final lowest similarity, which needs a comparison on real notes.

#### Behavior Contract

##### Inputs and Outputs

- `POST /v1/related` with the open note's path, and `POST /v1/search` with the search text; both with the project, a limit and the exclusions the API understands. The plugin applies every exclusion to the answer again. The API ignores the case of an excluded file name.
- A note that changed after the Wiki collected it is shown with a remark. A note that this vault lacks is hidden and counted.
- Two related notes are linked when they are closer to each other than the open note is to its best match, as with Qdrant.
- Opening or unpinning a note, the refresh command and a saved setting ask for related notes. Saving, creating, renaming or deleting a note sends nothing; a renamed or deleted note leaves the panel. One related-notes request runs at a time, and an answer is kept for at most five minutes.

##### Failure Behavior

No request is sent without an HTTPS address and a token, and the connection check refuses while Qdrant is chosen. Another major contract version, a missing contract header, an unknown status, an HTTP error, a wrong shape and 30 seconds without an answer each give a message without the address, the token or server text. A failed request is not repeated by itself.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0071-CHK-0001 | The default source sends nothing to the Wiki | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0071-VER-0001 |
| SPEC-0071-CHK-0002 | The Wiki source serves the panel and the search | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0071-VER-0002 |
| SPEC-0071-CHK-0003 | The token and excluded notes stay out of requests, files and messages | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0071-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | With the default setting no request goes to the Wiki, and every earlier test passes | REQ-0001-FR-0002 |
| AC-0002 | With the Wiki chosen, the list, the graph's links, the remarks and the search come from its answers, no CLI starts, and each state of the answer has its own message | REQ-0001-FR-0007 |
| AC-0003 | The token is sent in the request header only and is never saved in the settings file or shown; an excluded open note is not sent; the personal bundle is excluded in the request and in the answer | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0071-VER-0001 | AC-0001 | Earlier tests and a test of the default source | behavior-test | The Task's Results |
| SPEC-0071-VER-0002 | AC-0002 | Unit tests on made-up answers and view tests of the built plugin | behavior-test | The Task's Results |
| SPEC-0071-VER-0003 | AC-0003 | Unit tests of the client and a view test of the settings | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0071-VER-0001 |
| REQ-0001-FR-0007 | ADR-0031 | AC-0002 | SPEC-0071-VER-0002 |
| REQ-0001-NFR-0001 | ADR-0031 | AC-0003 | SPEC-0071-VER-0003 |
