---
title: "Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0063-PLAN-0001"
parent_ids: ["SPEC-0063"]
initial_authorization: "SPEC-0063-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Deliver `SearchModal` excerpt/hover/drag parity, inline confirmed `노트 색인 갱신` buttons on stale-index banners, graph `role="group"` ARIA and `+`/`-`/`0` keyboard zoom/reset, abortable settings search diagnostics, configurable `minScore` filtering, and `GDE-0003` activation (`draft -> in-review -> active`).

###### Scope

`src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`, `tests/application/**`, `docs/05.operations/01.guides/0003-qa-cicd-workflow.md`, `README.md`, `CHANGELOG.md`, `docs/03.specs/README.md`, `docs/99.templates/registry.json`, and this Spec Package.

##### Constraints

- Keep zero runtime npm dependencies (`ADR-0029`) and keep TypeScript pinned at `7.0.2` (PR #55 held).
- Preserve `ADR-0030` security boundaries across every index entrypoint including inline buttons.
- Transition `GDE-0003` cleanly one state per commit (`draft -> in-review` then `in-review -> active`).
- Maintain `src/core.ts` 100% and `main.js` >= 90% line coverage.

###### Risks and Mitigations

- Inline status button breaking existing status text matching in tests or accidentally triggering indexing without confirmation: render the status text cleanly before the inline button and call `plugin.startOrStopIndex()` directly. Owner: Frontend Engineer.
- High `minScore` filtering all neighbours causing unnecessary `/points` requests or misleading UI: filter before `/points` vector fetch so `< 2` remaining items skip `/points`, and show `"관련 노트가 없습니다."` when all neighbours fall below threshold. Owner: Frontend Engineer.
- Aborting `의미 검색 확인` on settings close showing a spurious failure notice: suppress error notices when `signal.aborted` is true. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner if any step would weaken `ADR-0029`/`ADR-0030` or alter held PR #55.

#### Dependencies

##### Prerequisites

Builds on `main` (`87cbd8c`, after `SPEC-0062`).

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `62` to `63`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Implement `SearchModal` UX, inline stale-index actions, graph ARIA/keyboard zoom, diagnostic abort, `minScore` setting, tests, docs, and `GDE-0003` activation | none | Frontend Engineer | `src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`, `tests/application/**`, `docs/05.operations/01.guides/0003-qa-cicd-workflow.md`, `README.md`, `CHANGELOG.md`, `docs/03.specs/**`, `docs/99.templates/registry.json` | AC-0001; AC-0002 | SPEC-0063-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0063-TSK-0001](01.tasks/tsk-0001-search-ux-a11y-and-guide-activation.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main` cleanly. The issued Spec number `63` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0063-PLAN-0001-CHK-0001 | All new behaviors, coverage floors, design-initialization, `GDE-0003` active contract, and security invariants pass | Plugin tests, document/lifecycle validators, hosted CI, and diff | local process, hosted runner, and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 captures RED baseline before implementation, then runs `npm run check`, `check-coverage.sh`, `design-initialization`, `documents.py contracts`, `readiness.py doc-readiness`, `documents.py lifecycle`, independent read-only review, and hosted PR CI.

##### Evidence Plan

Record all actual failing, passing, review, and hosted CI observations in `SPEC-0063-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

`DESIGN.md`, `GDE-0003`, `README.md`, and `CHANGELOG.md` are updated directly in this slice, so nothing remains to promote separately.

##### Consumer Updates

`README.md`, `DESIGN.md`, `CHANGELOG.md`, and `GDE-0003` reflect the new capabilities and active operational guide state.
