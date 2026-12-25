---
title: "Tested Plugin Views"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0057-PLAN-0001"
parent_ids: ["SPEC-0057"]
initial_authorization: "SPEC-0057-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Tested Plugin Views

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

A small fake DOM lets the tests run the real views of the bundle. Rejected: `jsdom`, because it is a new dependency and still lacks the graph's screen coordinates; and lower expectations for the views, because users meet that code first.

###### Scope

`src/main.ts`, `package.json`, `tests/**`, `CHANGELOG.md`, `docs/**`: the CI/CD policy sentence about the floor, the issued Spec number in the Registry, the Stage 03 index and this package.

##### Constraints

No new dependency. A test checks a result that a user or Obsidian sees.

###### Risks and Mitigations

- The fake DOM can differ from Obsidian. It holds only what the plugin calls, and the owner tries the three fixes in Obsidian. Owner Frontend Engineer.
- A test can run a line without checking it. Deliberate defects in `src/main.ts` must fail the tests. Owner Frontend Engineer.

###### Escalation

Stop and ask the project owner when a test needs another change of plugin behavior.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Tested views, three fixes and a floor of 90% | none | Frontend Engineer | `src/main.ts`, `package.json`, `tests/**`, `CHANGELOG.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0057-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0057-TSK-0001](01.tasks/tsk-0001-test-plugin-views.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0057-PLAN-0001-CHK-0001 | The tests catch defects and the fixes work | The plugin tests and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the tests on the earlier and the new `src/main.ts`, `npm run check`, the coverage check, deliberate defects, the document validators and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the coverage check again.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The CI/CD policy states the floor rule.

##### Consumer Updates

`tests/application/README.md`, `tests/README.md` and `CHANGELOG.md` describe the change.
