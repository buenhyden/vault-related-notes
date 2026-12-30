---
title: "Oxfmt and Edit Check"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0074-PLAN-0001"
parent_ids: ["SPEC-0074"]
initial_authorization: "SPEC-0074-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Oxfmt and Edit Check

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The commit hook, CI and the agents apply one shape to the code, and nothing else formats the same types.

###### Scope

`package.json`, `package-lock.json`, `.oxfmtrc.json`, `.pre-commit-config.yaml`, `src/**`, `styles.css`, `esbuild.config.mjs`, `scripts/**`, `tests/**`, `.github/**`, `.agents/**`, `.claude/**`, `.codex/**`, `README.md`, `CONTRIBUTING.md`, `docs/00.workspace/**`, `docs/05.operations/**`, `docs/99.templates/registry.json` and this Spec Package.

##### Constraints

- The formatting is a commit of its own, without a change of behaviour.
- A hook never writes a file.
- Completed Spec Packages stay as they are.

###### Risks and Mitigations

- The formatting changes the plugin: the minified build before and after is compared. Owner: Platform Engineer.
- The edit check slows or blocks an agent: it checks only the edited files, has a time limit and passes when it cannot run. Owner: Platform Engineer.

###### Escalation

Stop and ask the project owner before the merge.

#### Dependencies

##### Prerequisites

SPEC-0073 is merged.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `73` to `74`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Oxfmt, the edit check, their tests and the documents | none | Platform Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0074-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0074-TSK-0001](01.tasks/tsk-0001-oxfmt-and-edit-check.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit of the merge removes both. The issued number `74` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0074-PLAN-0001-CHK-0001 | Contract tests and document checks pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, the runtime contract tests, `documents.py contracts`, `documents.py cross-links`, `workspace.py script-inventory`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0074-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

The policies and guides are updated directly, so nothing remains to promote.

##### Consumer Updates

`scripts/README.md`, the provider files, the guides and the Stage 00 policies name Oxfmt and the edit check.
