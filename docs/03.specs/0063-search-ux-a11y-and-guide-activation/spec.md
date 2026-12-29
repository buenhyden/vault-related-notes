---
title: "Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0063"
initial_authorization: "SPEC-0063-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Complete the next wave of plugin UX, accessibility, and operational documentation readiness: bring `SearchModal` up to parity with the related-notes panel (excerpts, hover preview, drag-to-link), surface an inline confirmed `노트 색인 갱신` action on stale-index banners without weakening `ADR-0030`, upgrade graph ARIA semantics (`role="group"`) and keyboard zoom/reset controls (`+`/`-`/`0`) alongside abortable settings search diagnostics, add a configurable minimum similarity threshold (`minScore`), and graduate `GDE-0003` (`docs/05.operations/01.guides/0003-qa-cicd-workflow.md`) from `draft` to `active`.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002 (related-notes panel, graph, and semantic search), REQ-0001-FR-0006 (confirmed index update), and REQ-0001-NFR-0001 (read-only key boundary and confirmed-only indexing). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) and [ADR-0030](../../02.architecture/02.decisions/0030-confirmed-index-update.md) constrain runtime dependencies and confirmed indexing.

##### Consumers

Users of the Obsidian desktop plugin and contributors relying on the active QA & CI/CD operations guide.

#### Scope

##### In Scope

- `SearchModal` parity: validate optional `text` (`string | null | undefined`) on `SearchRow`, render `.vrn-excerpt` when `settings.showExcerpt` is enabled, and attach shared `hover-link` preview and `dragstart` wikilink generation to search result links (`src/core.ts`, `src/main.ts`).
- Stale-index inline action: render an inline `.vrn-inline-action` button (`노트 색인 갱신`) inside stale/withheld status notices in `RelatedView` and `SearchModal`, routing exclusively through `plugin.startOrStopIndex()` (`--prune --dry-run` preview + `IndexModal` confirmation). Style `.vrn-inline-action` with `DESIGN.md` / `--vrn-*` tokens and `:focus-visible`.
- Graph accessibility and diagnostic cancellation: change `.vrn-graph` from `role="img"` to `role="group"` with `tabindex="0"` and `aria-label`, add keyboard `+`/`=` (zoom in), `-` (zoom out), and `0` (reset) controls sharing zoom bounds with wheel zoom, update the graph hint copy, and cancel any in-flight `의미 검색 확인` diagnostic CLI run on settings tab `hide()`, `plugin.onunload()`, or `quit`.
- Minimum similarity threshold (`minScore`): add `Settings.minScore` (`MIN_SCORE = 0`, `MAX_SCORE = 1`, default `0`), `core.normalizeMinScore`, pre-vector filtering in `core.related`, and the `최소 유사도` field in settings.
- Operational guide activation: refresh and transition `GDE-0003` (`docs/05.operations/01.guides/0003-qa-cicd-workflow.md`) through `draft -> in-review -> active`.
- Tests under `tests/application/` and current-surface updates in `DESIGN.md`, `styles.css`, `README.md`, and `CHANGELOG.md`.

##### Out of Scope

- Adding runtime npm dependencies (`ADR-0029`) or upgrading TypeScript (`7.0.2` stays pinned; PR #55 remains held).
- Removing completed historical Spec Packages from `docs/03.specs/`.
- Release version bump and `0.7.0` tag push (handled in the follow-up release preparation PR after `SPEC-0063` merges).

#### Behavior Contract

##### Inputs and Outputs

- **SearchModal excerpt, hover preview, and drag-to-link**: `core.isSearchRow` accepts `text` when `undefined`, `null`, or `string` and rejects other types. `SearchModal` renders `.vrn-excerpt` using `core.excerpt(row.text)` only when `settings.showExcerpt` is `true` and the excerpt is non-empty, and wires `mouseover` (`hover-link`) and `dragstart` (`text/plain` markdown link) on each search result link.
- **Inline stale-index action**: When `RelatedView.render` receives `stale = true` (unindexed/modified open note or withheld stale/deleted neighbours) or `SearchModal` withholds stale/deleted rows, `.vrn-status` appends a `.vrn-inline-action` button (`노트 색인 갱신` or `중지` while running) whose click calls `plugin.startOrStopIndex()`. Normal non-stale status messages render no inline button.
- **Graph ARIA & keyboard zoom/reset + settings diagnostic abort**:
  - `.vrn-graph` sets `role="group"`, `tabindex="0"`, and `aria-label="${file.basename}와 관련 노트 ${items.length}개"`.
  - Pressing `+` or `=` zooms in around the viewBox center; `-` zooms out; `0` resets to `HOME`; all three clamp to `[HOME.w / 4, HOME.w * 3]` and call `preventDefault()`.
  - `의미 검색 확인` creates an `AbortController` passed to `plugin.searchRows("연결 확인", signal)`. Closing the settings tab (`hide()`), unloading the plugin, or quitting aborts that controller, terminates any hanging CLI process, and restores the button without surfacing a spurious error notice.
- **Minimum similarity threshold (`minScore`)**:
  - `core.normalizeMinScore(value)` returns `0` for empty/non-finite inputs and clamps finite numbers to `[0, 1]` rounded to 2 decimal places (`Math.round(clamped * 100) / 100`).
  - `core.related(call, notePath, limit, exclude, isCurrent, minScore = 0)` filters grouped notes to `item.score >= minScore` before requesting `/points` vectors for graph edges.
  - `RelatedSettingTab` exposes `최소 유사도` (`0–1`, default `0`), normalized and persisted on change/close.
- **QA & CI/CD Guide (`GDE-0003`)**: Updated with `design-initialization` and current `SPEC-0062`/`SPEC-0063` verification alignment and transitioned `draft -> in-review -> active`.

##### Failure Behavior

- Non-string/non-null `text` in a CLI search row causes `core.isSearchRow` to reject the payload as incompatible.
- Out-of-range or non-numeric `minScore` values clamp/fallback safely to `[0, 1]` without failing queries or rendering.
- Aborting `의미 검색 확인` on settings close or unload terminates the child process cleanly and leaves no pending promise or unhandled rejection.
- Clicking the inline `노트 색인 갱신` button when the CLI or env file is missing, or when preview returns 0 notes, fails safely with one notice and changes nothing in the index.

###### Frontend Design Contract

- **Design System**: [DESIGN.md](../../../DESIGN.md) — version: `1.0.0` (mapped from `buenhyden/hy.design-system` `v3.16.3`, `console` archetype, `Operate` surface mode)
- **Design System Status**: Complete
- **Token Groups Used**: `colors`, `typography`, `rounded`, `spacing`, `components`
- **New Reusable Components**: `.vrn-inline-action` (compact inline status action button added to `DESIGN.md` `## Components`)
- **Token Deviations**: None — Obsidian host CSS variables remain primary with `--vrn-*` `console` fallbacks under `ADR-0029`

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0063-CHK-0001 | SearchModal UX, inline stale-index action, graph ARIA/keyboard zoom, diagnostic abort, `minScore` filtering, and `GDE-0003` active contract behave as specified | `src/**`, `styles.css`, `DESIGN.md`, `tests/application/**`, `docs/05.operations/01.guides/0003-qa-cicd-workflow.md` | local process and hosted runner | every change in this package | SPEC-0063-VER-0001 |
| SPEC-0063-CHK-0002 | Inline index actions preserve confirmed-only indexing (`ADR-0030`) and zero runtime dependencies (`ADR-0029`) | The diff against `main` | independent reader | before acceptance | SPEC-0063-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | New tests for every contract behavior fail before implementation and pass after it; `npm run check`, `check-coverage.sh`, `design-initialization`, and `GDE-0003` active document/lifecycle checks pass | REQ-0001-FR-0002 |
| AC-0002 | Inline `노트 색인 갱신` buttons in panel and SearchModal enforce `--dry-run` preview + `IndexModal` confirmation with zero write-key exposure, and independent read-only review approves the diff | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0063-VER-0001 | AC-0001 | Plugin unit/integration test, coverage, design-initialization, and guide contract/lifecycle runs | behavior-test | The Task's Results |
| SPEC-0063-VER-0002 | AC-0002 | Independent read-only code review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0063-VER-0001 |
| REQ-0001-NFR-0001 | ADR-0030 | AC-0002 | SPEC-0063-VER-0002 |
