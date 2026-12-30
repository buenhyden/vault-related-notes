---
title: "Wiki Only Search"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0072"
initial_authorization: "SPEC-0072-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Wiki Only Search

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Take related notes and semantic search from the Wiki alone, and remove Qdrant, Ollama, the search CLI and the index update from the plugin.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0007 (the Wiki as the only source), REQ-0001-FR-0002 (display and link behavior stays), REQ-0001-NFR-0001 (security) and REQ-0001-NFR-0002 (data). REQ-0001-FR-0004 and REQ-0001-FR-0006 are withdrawn. The decision is [ADR-0032](../../02.architecture/02.decisions/0032-wiki-only-search.md).

##### Consumers

Users of the panel, the graph and the semantic search who have access to the Wiki.

#### Scope

##### In Scope

- `src/**`, `styles.css`, `tests/application/**`, and the descriptions in `manifest.json` and `package.json`.
- The requirement, the decisions, the architecture description with its diagrams, and every document that names the removed parts.

##### Out of Scope

- A version bump and a release.
- Data on the owner's server, the vault's own search CLI, and the Wiki's collection of notes.
- Any new feature.

#### Behavior Contract

##### Inputs and Outputs

- The requests, the exclusions and the remarks stay as SPEC-0071 defines them; the source setting is gone.
- Settings: Wiki address, token, project, lowest similarity, exclusions, number of notes and excerpts. Keys of retired settings are ignored and leave the file on load.
- On load the plugin deletes the stored Qdrant address, Basic account and read key without reading them.
- The command `index-update` and its buttons no longer exist.

##### Failure Behavior

As SPEC-0071 defines. Without an address and a token the panel says what is missing and sends nothing.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0072-CHK-0001 | The plugin has no Qdrant, CLI, Ollama or index path | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0072-VER-0001 |
| SPEC-0072-CHK-0002 | The panel and the search work from the Wiki as before | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0072-VER-0002 |
| SPEC-0072-CHK-0003 | Old settings and secrets are cleaned up, and the token stays private | `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0072-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The source has no Qdrant request, child process or environment variable, and no command or setting for them | REQ-0001-FR-0007 |
| AC-0002 | The list, the graph, filters, links, pinning and the search pass their tests on Wiki answers | REQ-0001-FR-0002 |
| AC-0003 | Retired secrets are deleted on load, unknown setting keys are not kept, and the token is never saved in the settings file or shown | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0072-VER-0001 | AC-0001 | A search of the source and a test of the commands and settings | behavior-test | The Task's Results |
| SPEC-0072-VER-0002 | AC-0002 | Unit tests on made-up answers and view tests of the built plugin | behavior-test | The Task's Results |
| SPEC-0072-VER-0003 | AC-0003 | Tests of the load and the settings | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0007 | ADR-0032 | AC-0001 | SPEC-0072-VER-0001 |
| REQ-0001-FR-0002 | ADR-0029 | AC-0002 | SPEC-0072-VER-0002 |
| REQ-0001-NFR-0001 | ADR-0032 | AC-0003 | SPEC-0072-VER-0003 |
