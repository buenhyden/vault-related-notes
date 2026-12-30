---
title: "Graph View Upgrade and Panel Discovery Workflow Enhancements"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0064"
initial_authorization: "SPEC-0064-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Graph View Upgrade and Panel Discovery Workflow Enhancements

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Upgrade both the Related Notes Graph View and the panel's discovery-and-linking workflow while keeping zero runtime dependencies (`ADR-0029`), read-only Qdrant queries and confirmed-only indexing (`ADR-0030`), and `DESIGN.md` (`buenhyden/hy.design-system` v3.16.3 `console` / `Operate` mode) token alignment.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002 (related-notes panel list and graph, copying related links, and vault UX) and REQ-0001-NFR-0001 (read-only key boundary and no unintended writes). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) and [ADR-0030](../../02.architecture/02.decisions/0030-confirmed-index-update.md) govern zero runtime dependencies and key boundaries.

##### Consumers

Obsidian desktop users exploring related notes and linking unlinked knowledge in their vault.

#### Scope

##### In Scope

- **Graph View Upgrades (`src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`)**:
  - Canvas toolbar with accessible zoom in (`+`), zoom out (`−`), fit-to-nodes (`맞춤`), label toggle (`라벨`), and peer-edge toggle (`피어선`) buttons; auto-fit viewBox (`core.fitViewBox`) adapting to node count and dragged positions; deterministic label collision avoidance (`core.labelOffsets`).
  - Interactive legend filter chips for dynamic vault folder groups (`core.folderGroup`: `10_Inbox`, `20_ZK`, `30_PARA`, deterministic color palette for custom top-level folders, and root `기타`), link state (`이미 링크됨` / `미링크`), and peer edges (`서로 가까움`).
  - Compact node detail inspector strip below the graph showing the last hovered/focused node's title, score, link badge, path › heading, optional excerpt (`showExcerpt`), and quick actions (`열기`, `새 탭`, `링크 복사`, `링크 삽입`), plus right-click node context menu (`노트 열기`, `새 탭에서 열기`, `위키링크 복사`, `현재 노트에 링크 삽입`).
  - Score-proportional spoke edge thickness and opacity (`core.edgeStyle`).
- **Panel Discovery & Linking Features (`src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`)**:
  - Panel Pin (`고정` / `고정됨`) toggle locking the panel to the current note across `file-open` events (automatically following rename or unpinning cleanly on delete).
  - Unlinked-only filter toggle (`미링크만`) synced across list and graph views, plus per-item wikilink copy (`복사`) and safe wikilink insertion (`링크 삽입`): inserts `[[path|title]]` at the active editable `MarkdownView` cursor for the source note, or safely falls back to clipboard copy with an explanatory notice without mutating vault files in the background.
  - Inline panel sort selector (`유사도순`, `미링크 우선`, `제목순`, `경로순`) and live keyword filter input (`결과 필터…`) operating client-side on cached results without extra Qdrant calls.
- Unit and integration tests under `tests/application/`, plus current-surface updates in `DESIGN.md`, `README.md`, and `CHANGELOG.md`.

##### Out of Scope

- Adding external runtime npm dependencies (`ADR-0029`) or upgrading TypeScript (`7.0.2` stays pinned; PR #55 remains held).
- Background direct file writes when no editable Markdown editor is open for the source note.
- Separate unlinked-only bulk copy command (explicitly excluded by project owner).
- Release `0.8.0` version bump and tag push (handled in the follow-up release prep PR after `SPEC-0064` merges).

#### Behavior Contract

##### Inputs and Outputs

- **Pure graph & filter helpers (`src/core.ts`)**:
  - `core.wikilink(item)` formats `[[<path-without-.md>|<title>]]`; `core.linkList` builds bullet lines from `core.wikilink`.
  - `core.folderGroup(path)` preserves `10_Inbox` (`vrn-inbox`, `Inbox`), `20_ZK` (`vrn-zk`, `ZK`), `30_PARA` (`vrn-para`, `PARA`), deterministically assigns any other top-level folder to `vrn-cat-1`..`vrn-cat-4` with the folder name as label, and maps root files without `/` to `vrn-other` (`기타`). Existing `core.rootClass` stays backward-compatible.
  - `core.filterAndSort(items, isLinked, options)` filters by `unlinkedOnly` / `linkState` (`all` | `linked` | `unlinked`), `hiddenGroups`, and case-insensitive substring `query` (matching title, path, heading, excerpt), and sorts by `score`, `unlinked`, `title`, or `path`.
  - `core.filterGraph(result, isLinked, options)` applies the same filters while remapping peer `edges` indices to the kept subset.
  - `core.fitViewBox(points, pad)` returns `{ x, y, w, h }` bounding `(100, 100)` and all `points` with padding and minimum width/height `120`.
  - `core.labelOffsets(points, labels)` returns deterministic `{ x, y }[]` nudged to reduce overlap between adjacent node labels and the center label while staying bounded near each node.
  - `core.edgeStyle(score, minScore, maxScore)` maps score to deterministic stroke width (`0.55`–`1.85`) and opacity (`0.35`–`1.00`).
- **Panel pin, filter, sort & link insertion (`src/main.ts`)**:
  - Pin toggle sets `plugin.pinnedPath` to the displayed note's path. While pinned, `file-open` refreshes keep showing the pinned note; renaming the pinned note updates `pinnedPath`; deleting the pinned note clears `pinnedPath`. Unpinning refreshes to the active note.
  - Panel toolbar exposes live keyword filter, `미링크만` toggle, and sort select (`score`/`unlinked`/`title`/`path`) applied client-side to cached results.
  - `plugin.insertOrCopyLink(sourceFile, item)` locates an editable `MarkdownView` (`getMode() === "source"`) open on `sourceFile.path` and calls `editor.replaceSelection(core.wikilink(item))`; otherwise copies `core.wikilink(item)` to clipboard with an explanatory notice and never writes to disk directly.
  - `plugin.copySingleLink(item)` copies `core.wikilink(item)` to clipboard with a confirmation notice.
- **Graph UI (`src/main.ts`)**:
  - Renders `.vrn-graph-toolbar` (`+`, `−`, `맞춤`, `라벨`, `피어선`), score-styled spokes, collision-adjusted labels, interactive legend `<button>` filter chips for dynamic folder groups and link/peer toggles, right-click node `Menu`, and `.vrn-inspector` strip persisting the last hovered/focused node with quick action buttons (`열기`, `새 탭`, `링크 복사`, `링크 삽입`).

##### Failure Behavior

- When filtering leaves 0 visible items, the panel displays `"필터 조건과 일치하는 관련 노트가 없습니다."` while keeping filter controls and legend chips accessible so the user can clear filters.
- When clipboard access fails during `copySingleLink` or editor-fallback `insertOrCopyLink`, a notice reports the failure reason without throwing unhandled rejections.
- No new network call or write-key access is introduced by any graph, filter, sort, pin, or link-insertion action.

###### Frontend Design Contract

- **Design System**: [DESIGN.md](../../../DESIGN.md) — version: `1.0.0` (mapped from `buenhyden/hy.design-system` `v3.16.3`, `console` archetype, `Operate` surface mode)
- **Design System Status**: Complete
- **Token Groups Used**: `colors`, `typography`, `rounded`, `spacing`, `components`
- **New Reusable Components**: `.vrn-pin`, `.vrn-controls`, `.vrn-filter-chip`, `.vrn-graph-toolbar`, `.vrn-inspector`, `.vrn-item-actions` (documented in `DESIGN.md` `## Components`, styled exclusively via Obsidian host variables + scoped `--vrn-*` `console` tokens)
- **Token Deviations**: None — Obsidian host CSS variables remain primary with `--vrn-*` `console` and `hy.design-system` category fallbacks under `ADR-0029`

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0064-CHK-0001 | All graph upgrades (toolbar, auto-fit, label collision avoidance, interactive legend, inspector, context menu, dynamic folder colors, score-weighted edges) and panel features (pin, unlinked filter, sort, keyword filter, safe editor insert / clipboard fallback) behave as contracted | `src/**`, `styles.css`, `DESIGN.md`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0064-VER-0001 |
| SPEC-0064-CHK-0002 | Zero runtime dependencies (`ADR-0029`), zero write-key exposure (`ADR-0030`), and zero silent background vault file writes | The diff against `main` | independent reader | before acceptance | SPEC-0064-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | New unit and integration tests for every contract behavior fail before implementation and pass after it; `npm run check`, `check-coverage.sh`, and `design-initialization` pass | REQ-0001-FR-0002 |
| AC-0002 | Independent read-only review confirms zero runtime dependencies, zero write-key exposure, confirmed-only indexing, and safe editor-only/clipboard-fallback link insertion | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0064-VER-0001 | AC-0001 | Plugin unit/integration test, coverage, and design-initialization runs | behavior-test | The Task's Results |
| SPEC-0064-VER-0002 | AC-0002 | Independent read-only code review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0064-VER-0001 |
| REQ-0001-NFR-0001 | ADR-0030 | AC-0002 | SPEC-0064-VER-0002 |
