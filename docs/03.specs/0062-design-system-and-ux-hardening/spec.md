---
title: "Design System Alignment and Plugin UX Hardening"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-29"
layer: "specs"
artifact_id: "SPEC-0062"
initial_authorization: "SPEC-0062-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Design System Alignment and Plugin UX Hardening

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Initialize the repository's root design system (`DESIGN.md`) from `buenhyden/hy.design-system` (`v3.16.3`, `console` archetype, `Operate` mode) while keeping Obsidian host theme priority and zero runtime dependencies (`ADR-0029`), and resolve residual UX and reliability limits in semantic search CLI lifecycle, graph pointer/keyboard accessibility, and panel/command workflows without weakening `ADR-0030` security boundaries.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002 (related-notes panel, graph, and semantic search), REQ-0001-FR-0006 (confirmed index update), and REQ-0001-NFR-0001 (read-only key boundary and confirmed-only indexing). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) governs zero-dependency bundling and [ADR-0030](../../02.architecture/02.decisions/0030-confirmed-index-update.md) governs confirmed index updates.

##### Consumers

Users of the Obsidian desktop plugin and contributors maintaining its UI, styles, and tests.

#### Scope

##### In Scope

- Root `DESIGN.md` initialized with `buenhyden/hy.design-system` (`v3.16.3`) `console` archetype (`Operate` surface mode, Daylight and Midnight palettes, typography, spacing, radius, contrast, accessibility, and component token groups) mapped as fallbacks beneath Obsidian host CSS variables.
- `styles.css` aligned to `DESIGN.md` tokens: Obsidian variables first with `console` Daylight/Midnight fallbacks, `>= 12px` metadata readability floor, `tabular-nums`, `word-break: keep-all`, visible `:focus-visible` rings, high-contrast and reduced-motion media queries.
- Semantic search CLI (`query`) safety timeout (default 30 seconds) and `AbortController` cancellation on `SearchModal` re-search, close, invalidation, or plugin unload (`src/core.ts`, `src/main.ts`).
- Graph interaction and accessibility hardening: track active `pointerId` across node drag and background pan, ignore secondary pointer/button interference, apply macOS-aware `metaKey` vs `ctrlKey` new-tab modifier detection, support keyboard `focus`/`blur` highlighting matching hover, and support `Space` alongside `Enter` to open focused graph nodes.
- Panel and command UX enhancements: add `노트 색인 갱신` command palette entry and panel `⋯` menu entry sharing the same confirmed `--dry-run` preview + modal workflow as settings (stopping an active run on repeat trigger), and add configurable `표시할 관련 노트 수` (`limit`, default 10, clamped 1–50) setting.
- Unit and integration tests under `tests/application/`, plus current-surface updates in `README.md` and `CHANGELOG.md`.

##### Out of Scope

- Adding `@buenhyden/design-tokens` or `@buenhyden/design-system` as runtime npm dependencies (the repository stays public and zero-runtime-dependency under `ADR-0029`).
- Upgrading TypeScript (`7.0.2` stays pinned; PR #55 remains held per project owner direction).
- Publishing a new release tag or modifying the external search CLI or Qdrant server.

#### Behavior Contract

##### Inputs and Outputs

- **Design system & styles**: `DESIGN.md` defines concrete `version`, `name`, `colors`, `typography`, `rounded`, `spacing`, and `components` tokens derived from `hy.design-system` v3.16.3 (`console` / `Operate` mode), passing `python3 scripts/validation/readiness.py design-initialization`. `styles.css` defines `--vrn-*` tokens scoped to plugin surfaces for light and `.theme-dark` modes, uses Obsidian CSS variables first with `--vrn-*` fallbacks, keeps metadata `>= 12px`, applies `word-break: keep-all` and `:focus-visible` outlines, and introduces no runtime dependencies.
- **Query CLI timeout and abort**: `DEFAULT_QUERY_TIMEOUT_MS` is `30_000`. Every `runCli("query", ...)` invocation enforces the timeout and accepts an optional `AbortSignal`. When `SearchModal` starts a new query, invalidates, closes, or the plugin unloads, any in-flight query child process is aborted (`child.kill()`). Timers and abort listeners are cleaned up on settlement.
- **Graph pointer and keyboard behavior**:
  - `core.isNewTabModifier(event, platform)` returns `Boolean(event.metaKey)` when `platform === "darwin"` and `Boolean(event.ctrlKey || event.metaKey)` otherwise; `openNote` uses it.
  - `renderGraph` records `pointerId` on `pointerdown` (primary button `0` only, ignored while another drag is active). `pointermove`, `pointerup`, and `pointercancel` ignore events whose `pointerId` does not match the active drag. Opening a node on `pointerup` requires primary button (`0`), no drag movement, and matching `pointerId`.
  - Graph node groups highlight connected nodes/edges on `focus` and clear on `blur` (when not dragging), carry an accessible `aria-label`, and open the note on `Enter` or `Space` (`preventDefault()` applied).
- **Panel & command UX**:
  - `Settings.limit` defaults to `LIMIT` (`10`) and is normalized by `core.normalizeLimit` to an integer within `[1, 50]` (falling back to `10` for invalid or empty input). `RelatedNotesPlugin.refresh` queries `core.related` with the normalized limit. The settings tab exposes `표시할 관련 노트 수`.
  - `RelatedNotesPlugin.startOrStopIndex()` centralizes index start/stop: starting runs `updateIndex()` (preview `--prune --dry-run` first, refuse empty vault, ask confirmation via `IndexModal`, never pass write key); calling while running aborts the active run; finishing notifies the user and synchronizes the settings button label if mounted.
  - Command `index-update` (`노트 색인 갱신`) and panel `⋯` menu item (`노트 색인 갱신…` / `노트 색인 갱신 중지`) both call `startOrStopIndex()`.

##### Failure Behavior

- A timed-out `query` CLI process is terminated and rejects with `"검색 CLI가 제한 시간 안에 끝나지 않았습니다. Ollama와 Qdrant 상태를 확인하세요."`.
- An already-aborted `AbortSignal` rejects without spawning a child process; aborting an active `SearchModal` query kills the child process and produces no stale status or result update.
- Invalid or out-of-range `limit` input falls back or clamps safely to `[1, 50]` without breaking panel rendering or Qdrant queries.
- Triggering `노트 색인 갱신` from the panel menu or command palette when the CLI or env file is missing, or when preview returns 0 notes, fails safely with one notice and changes nothing in the index.

###### Frontend Design Contract

- **Design System**: [DESIGN.md](../../../DESIGN.md) — version: `1.0.0` (mapped from `buenhyden/hy.design-system` `v3.16.3`, `console` archetype, `Operate` surface mode)
- **Design System Status**: Complete
- **Token Groups Used**: `colors`, `typography`, `rounded`, `spacing`, `components`
- **New Reusable Components**: None outside existing plugin surfaces (`vrn-view`, `vrn-list`, `vrn-graph`, `vrn-search`, `vrn-badge`, `vrn-toggle`, `vrn-menu`)
- **Token Deviations**: None — Obsidian host CSS variables take primary precedence with `hy.design-system` `console` tokens as deterministic fallbacks under `ADR-0029`

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0062-CHK-0001 | Design system initialization, styles tokens, CLI timeout/abort, graph accessibility, and panel/command UX behave as contracted | `DESIGN.md`, `styles.css`, `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0062-VER-0001 |
| SPEC-0062-CHK-0002 | Zero runtime dependencies (`ADR-0029`), no write-key access, and confirmed-only indexing (`ADR-0030`) remain intact | The diff against `main` | independent reader | before acceptance | SPEC-0062-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | New tests for every contract behavior fail before implementation and pass after it; `npm run check`, `check-coverage.sh`, and `readiness.py design-initialization` pass | REQ-0001-FR-0002 |
| AC-0002 | Confirmed index entrypoints in panel menu and command palette enforce preview+confirmation with zero write-key exposure, and independent read-only review approves the diff against `ADR-0029` and `ADR-0030` | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0062-VER-0001 | AC-0001 | Plugin unit/integration test, coverage, and design-initialization runs | behavior-test | The Task's Results |
| SPEC-0062-VER-0002 | AC-0002 | Independent read-only code review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0062-VER-0001 |
| REQ-0001-NFR-0001 | ADR-0030 | AC-0002 | SPEC-0062-VER-0002 |
