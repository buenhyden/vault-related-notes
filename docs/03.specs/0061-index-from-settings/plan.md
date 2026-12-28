---
title: "Index Update from the Settings"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-28"
layer: "specs"
artifact_id: "SPEC-0061-PLAN-0001"
parent_ids: ["SPEC-0061"]
initial_authorization: "SPEC-0061-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Index Update from the Settings

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The settings start the CLI that already does the work. The plugin adds the preview, the confirmation, the stop and the messages. ADR-0030 weighs the ways to supply the write key.

###### Scope

`src/core.ts`, `src/main.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `docs/**`: the requirement, both decisions, the issued Spec and ADR numbers in the Registry, the Stage 03 index and this package.

##### Constraints

No new dependency. The tests use a fake CLI process, so no test reaches a real index. No one opens the vault's env file for this work.

###### Risks and Mitigations

- A prune after an unfinished sync removes entries of notes that still exist elsewhere. The window warns about it, pruning is a separate choice, and a preview that finds no note is refused. Owner Frontend Engineer.
- An address that exists only as a user variable does not reach the update. The CLI names the missing variable, and the README lists what the file needs. Owner Frontend Engineer.

###### Escalation

Stop and ask the project owner when a step needs the plugin to read the write key, or when it would change a real index.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec and ADR numbers.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The confirmed index update and its principle | none | Frontend Engineer | `src/core.ts`, `src/main.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0061-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0061-TSK-0001](01.tasks/tsk-0001-confirmed-index-update.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The issued Spec and ADR numbers stay used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0061-PLAN-0001-CHK-0001 | The update runs only as confirmed and without a key from the plugin | The plugin tests and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the new tests on the earlier and the new source, `npm run check`, the coverage check, the document validators and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the tests again.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

The change itself updates REQ-0001, ADR-0029 and ADR-0030, so nothing is left to promote.

##### Consumer Updates

`README.md`, `CHANGELOG.md` and the pull request template describe the change.
