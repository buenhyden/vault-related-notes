---
title: "Theme Contrast and 0.9.0"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0067-PLAN-0001"
parent_ids: ["SPEC-0067"]
initial_authorization: "SPEC-0067-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Theme Contrast and 0.9.0

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Release `0.9.0` is readable in the default and Minimal themes.

###### Scope

`styles.css`, `src/core.ts`, `src/main.ts`, `tests/application/**`, `DESIGN.md`, `README.md`, `CHANGELOG.md`, `manifest.json`, `package.json`, `package-lock.json`, `docs/**` and this Spec Package.

##### Constraints

- Host variables stay first (ADR-0029).
- Add no dependency; TypeScript stays at `7.0.2`.

###### Risks and Mitigations

- A community theme or a CSS snippet still falls below the floor: the project owner checks live Obsidian after the release, and a patch release corrects it. Owner: Frontend Engineer.
- A theme changes its colours: the fixture names the versions it was read from. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner before a new function, a dependency or a fixed plugin colour that overrides a theme.

#### Dependencies

##### Prerequisites

Builds on `main` (`d132eb2`, SPEC-0066 merged).

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `66` to `67`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Contrast, high-contrast mode, target size, tests, design contract and version | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0067-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0067-TSK-0001](01.tasks/tsk-0001-theme-contrast.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main`. A published release is corrected by a patch release. The issued Spec number `67` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0067-PLAN-0001-CHK-0001 | Plugin tests, the measurement and the document contracts pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, the rendered contrast measurement, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0067-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

`DESIGN.md` is updated directly, so nothing remains to promote.

##### Consumer Updates

`README.md` and the architecture descriptions name version `0.9.0`.
