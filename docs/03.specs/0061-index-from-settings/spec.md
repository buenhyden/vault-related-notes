---
title: "Index Update from the Settings"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-28"
layer: "specs"
artifact_id: "SPEC-0061"
initial_authorization: "SPEC-0061-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Index Update from the Settings

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The user updates the note index from the plugin's settings with a click and a confirmation, without a terminal. The plugin still holds no write key.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0006, the index update, and REQ-0001-NFR-0001, security. [ADR-0030](../../02.architecture/02.decisions/0030-confirmed-index-update.md) decides the key boundary.

##### Consumers

Users of the plugin.

#### Scope

##### In Scope

- The settings tab, the confirmation and the CLI start in `src/main.ts` and `src/core.ts`.
- The tests in `tests/application/`.
- The read-only principle in REQ-0001, ADR-0029, ADR-0030, `README.md` and the pull request template, and `CHANGELOG.md`.

##### Out of Scope

- The search CLI, the Qdrant server and the vault's env file.
- Automatic or scheduled index runs, and a progress count, which the CLI does not print.
- A new dependency and a release.

#### Behavior Contract

##### Inputs and Outputs

- `노트 색인 갱신` first runs the CLI's `index --prune --dry-run`, which changes nothing.
- When notes changed or are gone, a window shows both counts. It offers `갱신만` when notes changed, `갱신하고 정리` when stored notes are gone, and `취소`. When nothing is to do, a notice says so and no window opens. The CLI stores nothing for a note without text and counts it as changed each time, so a vault with such a note always gets the window.
- `갱신만` runs `index`. `갱신하고 정리` runs `index --prune`. Closing the window equals `취소`.
- During a run the button reads `중지`, also after the settings were closed and opened again. A second click stops the run and starts nothing. Unloading the plugin or quitting Obsidian stops it too.
- `색인용 환경 파일` holds a path from the vault root or an absolute path. Empty means `.env`.
- The child process gets `--env-file` with that path and only the variables that Node needs. It gets no saved value, no key and no inherited `VAULT_SEARCH_*` variable.
- After a started update, also a stopped or failed one, the panel drops its cache and loads again.

##### Failure Behavior

A missing CLI or env file, a failed start, a non-zero exit and an unknown summary each show one notice with the reason, and the button is ready again. A preview that finds no note to index is a failure and offers no pruning. A failed preview runs no update.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0061-CHK-0001 | The update behaves as the contract states | The plugin tests | local process and hosted runner | every plugin change | SPEC-0061-VER-0001 |
| SPEC-0061-CHK-0002 | No write key passes through the plugin and nothing changes the index without a confirmation | The diff against `main` | independent reader | before acceptance | SPEC-0061-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | A test for each behavior in the contract fails on the earlier source and passes now, and `npm run check` and the coverage floors pass | REQ-0001-FR-0006 |
| AC-0002 | An independent review finds no path by which the plugin reads, stores, shows or passes on a write key, and no index change without a confirmation | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0061-VER-0001 | AC-0001 | The test and coverage runs | integration-test | The Task's Results |
| SPEC-0061-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0006 | ADR-0030 | AC-0001 | SPEC-0061-VER-0001 |
| REQ-0001-NFR-0001 | ADR-0030 | AC-0002 | SPEC-0061-VER-0002 |
