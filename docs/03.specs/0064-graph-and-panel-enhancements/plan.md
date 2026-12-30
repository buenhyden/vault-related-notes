---
title: "Graph View Upgrade and Panel Discovery Workflow Enhancements"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0064-PLAN-0001"
parent_ids: ["SPEC-0064"]
initial_authorization: "SPEC-0064-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Graph View Upgrade and Panel Discovery Workflow Enhancements

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Upgrade the Graph View (toolbar, auto-fit viewBox, label collision avoidance, interactive legend filters, node inspector strip, right-click context menu, score-proportional edges, dynamic folder palette) and panel workflow (pin toggle, unlinked-only filter, safe editor wikilink insertion with clipboard fallback, sort, and inline keyword filter) with full unit/integration test coverage.

###### Scope

`src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/03.specs/README.md`, `docs/99.templates/registry.json`, and this Spec Package.

##### Constraints

- Keep zero runtime npm dependencies (`ADR-0029`) and keep TypeScript pinned at `7.0.2` (PR #55 held).
- Preserve `ADR-0030` security boundaries and never write directly to vault markdown files when no editable Markdown editor is open.
- Maintain `src/core.ts` 100% and `main.js` >= 90% line coverage.

###### Risks and Mitigations

- Client-side filtering/re-rendering resetting user input focus while typing in the inline keyword filter: preserve `.vrn-filter-input` focus or update only the results region instead of tearing down the whole panel on each keystroke. Owner: Frontend Engineer.
- Dragging nodes or zooming colliding with legend/filter state: isolate graph layout/zoom cleanly per render while retaining view filter/sort/toggle preferences across rerenders. Owner: Frontend Engineer.
- Inserting a wikilink into the wrong note when the panel is pinned: match the `MarkdownView` file path explicitly against the panel's `sourceFile.path` before calling `editor.replaceSelection`, falling back to clipboard copy when unmatched or not in source mode. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner if any change would add a runtime dependency, write vault files without an active editor, or modify held PR #55.

#### Dependencies

##### Prerequisites

Builds on `main` (`77c204c`, release `0.7.0`).

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `63` to `64`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Implement pure graph/filter helpers, panel pin/filter/sort/link-insert UX, graph toolbar/inspector/context-menu/interactive-legend, styles, tests, and docs | none | Frontend Engineer | `src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/03.specs/**`, `docs/99.templates/registry.json` | AC-0001; AC-0002 | SPEC-0064-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0064-TSK-0001](01.tasks/tsk-0001-graph-and-panel-enhancements.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main` cleanly. The issued Spec number `64` remains reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0064-PLAN-0001-CHK-0001 | All graph/panel features, coverage floors, design-initialization, document contracts, and security invariants pass | Plugin tests, document/lifecycle validators, hosted CI, and diff | local process, hosted runner, and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 captures RED baseline before implementation, then runs `npm run check`, `check-coverage.sh`, `design-initialization`, `documents.py contracts`, `readiness.py doc-readiness`, `documents.py lifecycle`, independent read-only review, and hosted PR CI.

##### Evidence Plan

Record all actual failing, passing, review, and hosted CI observations in `SPEC-0064-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

`DESIGN.md`, `README.md`, and `CHANGELOG.md` are updated directly in this slice, so nothing remains to promote separately.

##### Consumer Updates

`README.md`, `DESIGN.md`, and `CHANGELOG.md` document the upgraded Graph View and panel discovery/linking workflows.
