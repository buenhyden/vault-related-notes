---
title: "Design System Alignment and Plugin UX Hardening"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-29"
layer: "specs"
artifact_id: "SPEC-0062-PLAN-0001"
parent_ids: ["SPEC-0062"]
initial_authorization: "SPEC-0062-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Design System Alignment and Plugin UX Hardening

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Initialize root `DESIGN.md` with `buenhyden/hy.design-system` (`v3.16.3`, `console` / `Operate` mode) tokens, align `styles.css`, and deliver semantic search CLI timeout/abort handling, graph pointer/keyboard accessibility fixes, and panel/command UX enhancements (`노트 색인 갱신` command/menu entrypoints and configurable `limit` setting) with full test coverage.

###### Scope

`DESIGN.md`, `styles.css`, `src/core.ts`, `src/main.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/03.specs/README.md`, `docs/99.templates/registry.json`, and this Spec Package.

##### Constraints

- Keep zero runtime npm dependencies (`ADR-0029`) and keep TypeScript pinned at `7.0.2` (PR #55 held).
- Preserve `ADR-0030` security boundaries: no write-key access, no automatic indexing, preview and explicit confirmation modal required for every index entrypoint.
- Maintain `src/core.ts` 100% and `main.js` >= 90% line coverage.

###### Risks and Mitigations

- Query timeout killing a slow local Ollama cold start: set default timeout to 30 seconds (`DEFAULT_QUERY_TIMEOUT_MS`) with a clear error message naming Ollama and Qdrant, and clean up timers/listeners on exit. Owner: Frontend Engineer.
- Extra CSS tokens conflicting with Obsidian community themes: keep Obsidian CSS variables first and scope `--vrn-*` `hy.design-system` fallbacks strictly to `.vrn-view` and `.vrn-search`. Owner: Frontend Engineer.
- Panel menu/command index trigger bypassing confirmation: route settings, panel menu, and command palette through one `startOrStopIndex()` -> `updateIndex()` path that always runs `--dry-run` and `IndexModal` first. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner if any change would add an external dependency, alter `ADR-0029`/`ADR-0030` boundaries, or require merging held PR #55.

#### Dependencies

##### Prerequisites

Builds on `main` (`99b7f9d`, release `0.6.0`) and `buenhyden/hy.design-system` `v3.16.3` `console` archetype tokens.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `61` to `62`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Initialize `DESIGN.md`, align `styles.css`, harden CLI query lifecycle and graph accessibility, add panel/command UX enhancements, and update tests and docs | none | Frontend Engineer | `DESIGN.md`, `styles.css`, `src/core.ts`, `src/main.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/03.specs/**`, `docs/99.templates/registry.json` | AC-0001; AC-0002 | SPEC-0062-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0062-TSK-0001](01.tasks/tsk-0001-design-system-and-ux-hardening.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main` cleanly. The issued Spec number `62` remains reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0062-PLAN-0001-CHK-0001 | All new behaviors, design-system readiness, coverage floors, and security invariants hold | Plugin tests, design-initialization check, document validators, and diff | local process, hosted runner, and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 captures failing evidence before implementation (new tests + `design-initialization`), then runs `npm run check`, `check-coverage.sh`, `readiness.py design-initialization`, changed-impact validation, hosted PR CI, and an independent read-only review.

##### Evidence Plan

Record all actual failing, passing, hosted CI, and independent review results in `SPEC-0062-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

Root `DESIGN.md`, `README.md`, and `CHANGELOG.md` are updated directly in this slice, so nothing remains to promote separately.

##### Consumer Updates

`README.md` documents the 5 commands, panel index menu item, `표시할 관련 노트 수` setting, and search CLI timeout; `CHANGELOG.md` records the unreleased changes.
