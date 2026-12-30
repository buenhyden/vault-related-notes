---
title: "Vault Related Notes Architecture Description"
version: "1.3.0"
type: "sdlc/architecture-description"
status: "active"
owner: "System Architect"
updated: "2026-12-30"
layer: "architecture"
artifact_id: "AD-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Vault Related Notes Architecture Description

## 내용 계약

### 본문과 규칙

#### Context and Boundaries

##### System Boundary

Vault Related Notes is a desktop-only (`isDesktopOnly: true`) Obsidian (`1.5.0+`) plugin that shows notes related to the open Markdown note, and semantic search, from the Wiki's HTTPS API. This describes the source after `0.9.2`; `0.9.2` itself still reads Qdrant and starts the vault's search CLI.

Intended readers are maintainers, architects, QA inspectors, operators, and AI agents reviewing the plugin's module boundaries, runtime data flows, security boundaries, and requirement traceability.

External actors and systems across the plugin boundary:

- **Obsidian Desktop Host (Electron)**: supplies `Plugin`, `ItemView`, `Modal`, `PluginSettingTab`, `MarkdownView`, `Menu`, `Notice`, `Workspace`, `Vault`, `MetadataCache`, `FileManager`, `SecretStorage`, `requestUrl`, and host theme CSS custom properties.
- **Wiki HTTPS API**: answers `/v1/related` and `/v1/search`, authenticated with a read-only token. It collects pushed notes and holds the vectors; the plugin starts neither.
- **GitHub Releases & Obsidian BRAT**: distribute the three release assets (`main.js`, `manifest.json`, `styles.css`) published from numeric version tags on `main`.

##### Constraints

- **Zero external runtime npm dependencies ([ADR-0029](../02.decisions/0029-plugin-build-and-delivery.md))**: `esbuild` bundles `src/core.ts`, `src/wiki.ts` and `src/main.ts` into a single CommonJS `main.js` with only `obsidian`, `electron`, `@codemirror/*`, `@lezer/*`, and `node:*` built-ins external; no third-party runtime packages or external design-system npm packages are shipped.
- **Read-only credential boundary ([ADR-0032](../02.decisions/0032-wiki-only-search.md), `REQ-0001-NFR-0001`)**: the Wiki address and its read-only token are read only from Obsidian `SecretStorage` (`data.json` stores no secrets). The plugin reads no environment variable, starts no child process and knows no write key.
- **No background vault file mutations**: wikilink insertion (`insertOrCopyLink`) writes via `editor.replaceSelection` only when an editable `MarkdownView` (`getMode() === "source"`) matching the displayed source note is open; otherwise it falls back safely to clipboard copy with a Notice and never calls `vault.modify`, `vault.process`, or `fs.writeFile`.
- **No telemetry and no undocumented network egress (`REQ-0001-NFR-0003`)**: observability uses Obsidian `Notice` and the developer console; all network calls target only the validated HTTPS Wiki address ([ADR-0031](../02.decisions/0031-wiki-search-source.md)).
- **Desktop-only runtime and Design System compliance**: compares files with Node's `crypto`; UI styling (`styles.css` + root `DESIGN.md`) keeps Obsidian host CSS custom properties primary with scoped `--vrn-*` `hy.design-system` (`v3.16.3`, `console` / `Operate` mode) Daylight/Midnight fallbacks, `:focus-visible` focus rings, `>= 12px` metadata floor, and `prefers-reduced-motion` / `prefers-contrast` support.

#### Structure

##### Building Blocks

Solution strategy: separate pure deterministic logic (`src/core.ts`, zero Obsidian imports) from the Obsidian UI adapter (`src/main.ts`), with the Wiki client (`src/wiki.ts`) between them, so pure logic is unit-tested directly by Node 26 without mocks while the built CommonJS `main.js` bundle is verified end-to-end against a lightweight fake Obsidian DOM harness (`tests/application/`).

```text
Title: Vault Related Notes Component Architecture
Type: Static Component and Boundary Diagram
Scope: Obsidian desktop plugin bundle (main.js + styles.css + manifest.json)
Legend: [Component] = internal module; (External) = host or external system; --> = call / data flow

  (Obsidian Host: Workspace, Vault, MetadataCache, SecretStorage, MarkdownView, requestUrl)
                     |                                     ^
                     | lifecycle / events / host CSS vars  | UI render / openLinkText / replaceSelection / Notice
                     v                                     |
  +-----------------------------------------------------------------------------------+
  | main.js (esbuild CommonJS bundle)                                                 |
  |                                                                                   |
  |  +-------------------------------------------+     +---------------------------+  |
  |  | src/main.ts (Obsidian Adapter & UI)       |     | src/core.ts (Pure Core)   |  |
  |  | - RelatedNotesPlugin (lifecycle, pin,     |---->| - httpsUrl, excluded      |  |
  |  |   fileState, link ops)                    |     | - filterAndSort,          |  |
  |  | - RelatedView (list, filter/sort,         |     |   filterGraph, folderGroup|  |
  |  |   SVG force graph, toolbar, legend chips, |     | - forceLayout, fitViewBox,|  |
  |  |   node menu, persistent inspector)        |     |   labelOffsets, edgeStyle |  |
  |  | - SearchModal                             |     | - RevisionCache           |  |
  |  | - RelatedSettingTab (SecretStorage, check)|     +---------------------------+  |
  |  +-------------------------------------------+                   ^                |
  |                       |                                          |                |
  |                       v                                          |                |
  |  +-------------------------------------------+                   |                |
  |  | src/wiki.ts (client, related, search)     |-------------------+                |
  |  +-------------------------------------------+                                    |
  +-----------------------|-----------------------------------------------------------+
                          | HTTPS POST (read-only token)
                          v
                  (Wiki HTTPS API)
```

| Building Block | Location | Responsibility | Owning Role |
| --- | --- | --- | --- |
| Pure Core Logic | `src/core.ts` | HTTPS address check, exclusion rule, vault path check, `RevisionCache`, client-side filtering/sorting, dynamic folder grouping, force layout, auto-fit viewBox, label collision avoidance, edge styling, and wikilink formatting | Frontend Engineer |
| Wiki Source | `src/wiki.ts` | Wiki API client with contract, status and timeout checks, exclusion mapping, related notes, search and connection check | Frontend Engineer |
| Plugin Controller & Views | `src/main.ts` | `RelatedNotesPlugin` lifecycle, removal of retired settings and secrets, SHA-256 comparison with the collected version (`fileState`), one Wiki request at a time, panel pin state, safe `insertOrCopyLink` / `copySingleLink`, `RelatedView` (list + interactive SVG graph + toolbar + legend chips + context menu + inspector), `SearchModal`, and `RelatedSettingTab` | Frontend Engineer |
| Scoped Stylesheet & Design System | `styles.css`, `DESIGN.md` | Obsidian host-variable-first styling with scoped `--vrn-*` Daylight/Midnight `console` tokens (`vrn-inbox`, `vrn-zk`, `vrn-para`, `vrn-cat-1..4`, `vrn-other`), accessibility outlines, reduced motion, and high-contrast overrides | Frontend Engineer |
| Release Manifest & Build Config | `manifest.json`, `esbuild.config.mjs` | Obsidian plugin metadata (`id`, `version`, `minAppVersion`, `isDesktopOnly: true`) and deterministic single-file CommonJS production bundling | Frontend Engineer |

##### Interfaces

All external boundaries are narrow, validated, and read-only.

| Interface | Producer | Consumer | Contract | Failure |
| --- | --- | --- | --- | --- |
| Wiki API (`/v1/related`, `/v1/search`, contract 1) | Wiki HTTPS service | `wiki.client`, `wiki.related`, `wiki.search`, `wiki.check` | HTTPS-only URL and Bearer token from SecretStorage; sends path, search text, project and exclusions; rows checked for `path`, `similarity`, `content_sha256` | No token, another major contract version, a missing contract header, an unknown status, a non-2xx status or 30 s without an answer throws a Korean error without address, token or server text |
| Obsidian Workspace & Editor API | Obsidian desktop host | `RelatedView`, `RelatedNotesPlugin` | `SecretStorage` for the Wiki address and token, `MetadataCache.resolvedLinks` for bidirectional link state, `Vault.readBinary` for the SHA-256 comparison, `MarkdownView` (`getMode() === "source"`) `editor.replaceSelection` for safe insertion | Unavailable SecretStorage disables the secret inputs; missing/preview/mismatched editor falls back to clipboard copy with Notice |
| BRAT GitHub Release Asset Contract | `.github/workflows/plugin-release.yml` | Obsidian BRAT client | Numeric tag matching `manifest.json` and `package.json` publishes `main.js`, `manifest.json`, and `styles.css` with post-upload byte verification | Tag/manifest mismatch, non-`main` commit, or check failure aborts release publication |

#### Runtime Behavior

##### Normal Flow

1. **Plugin Startup (`onload`)**: loads the known keys of `Settings` from `data.json` and drops the others from the file, normalizes `limit` (`1–50`) and `wikiMinScore` (`0–1`), deletes retired `LEGACY_SECRETS` without reading them, and registers `RelatedView`, hover-link source, ribbon icon, 4 commands (`open`, `refresh`, `search`, `copy-links`) and the `file-open`, `rename`, `delete` and `quit` listeners.
2. **Related Notes Lookup & Rendering (`refresh` → `RelatedView`)**: resolves either the pinned Markdown note (`pinnedPath`) or the active Markdown note, checks `RevisionCache`, and asks `/v1/related` once through `wiki.related`. The plugin applies `exclude`, `wikiMinScore` and the personal-bundle rule (`R-Personal-Briefing`) to the answer again, hides notes this vault lacks, adds a remark when a note changed after it was collected, and renders either List mode or interactive SVG Graph mode.
3. **Client-Side Discovery & Graph Exploration**: live keyword filter (`결과 필터…`), `미링크만` toggle, and sort selector (`유사도순`/`미링크 우선`/`제목순`/`경로순`) operate purely client-side over cached results via `core.filterGraph` (re-rendering only `.vrn-body` to preserve filter input focus). Graph mode lays out nodes deterministically (`core.forceLayout`), auto-fits the canvas (`core.fitViewBox`), separates colliding labels (`core.labelOffsets`), weights spoke edges by score (`core.edgeStyle`), colors top-level folders (`core.folderGroup`), scopes legend chips (`hiddenGroups`, `이미 링크됨`) to Graph mode, and updates the persistent `.vrn-inspector` strip and right-click `Menu`.
4. **Safe Wikilink Copy & Insertion**: `copySingleLink` writes `core.wikilink(item)` to the clipboard; `insertOrCopyLink` checks the active `MarkdownView` (or open `"markdown"` leaves when sidebar-focused) for `file.path === sourceFile.path && getMode() === "source"` and calls `editor.replaceSelection`, falling back to clipboard copy with Notice otherwise.
5. **Semantic Search**: `SearchModal` sends the text through `wiki.search`; a new query, a changed setting, a renamed or deleted note and closing the window each discard the earlier answer.

###### Plugin Lifecycle Diagram

`onload` merges `data.json` over `DEFAULTS` and registers the view, commands and events.
`file-open` starts a lookup; a vault `rename` or `delete` event
sends nothing: it clears the cache and takes the note out of the panel.
`fileState` compares the local file's SHA-256 with the collected one.

<!-- DIAGRAM:START id="plugin-runtime-lifecycle" type="sequence"
mermaid:
sequenceDiagram
    participant V as RelatedView
    participant O as Obsidian
    participant P as RelatedNotesPlugin
    participant W as wiki.ts
    participant A as Wiki API
    O->>P: onload()
    P->>P: DEFAULTS + data.json
    P->>O: register view/events
    O->>P: file-open
    opt 캐시에 결과가 없을 때
        P->>W: wiki.related()
        W->>A: POST /v1/related
        A->>W: results, links
        W->>P: fileState()
        W->>P: items, edges
    end
    P->>V: render()
    O->>P: onunload()
-->

![Obsidian이 플러그인을 초기화하고 file-open 이벤트로 Wiki에 물어 패널에 결과를 그린 뒤 onunload로 끝나는 순서](assets/plugin-runtime-lifecycle.svg)

<!-- DIAGRAM:END -->

###### Plugin Data Pipeline Diagram

The panel and the semantic search use the same connection and exclusions. Both answers pass the
exclusion check, and a note this vault lacks is hidden, before anything is shown.

<!-- DIAGRAM:START id="plugin-data-pipeline" type="architecture"
mermaid:
flowchart LR
    note["열린 노트<br/>active / pinned"] ==> related["관련 노트 요청<br/>wiki.related"]
    saved["설정·비밀값<br/>settings / secrets"] ==> config["연결·제외 준비<br/>wikiCall / wikiFilter"]
    query["검색어<br/>SearchModal"] ==> search["검색 요청<br/>wiki.search"]
    config ==> related
    config ==> search
    related ==> gate["제외·존재 검사<br/>excluded / fileState"]
    search ==> gate
    gate ==>|PANEL| shape["정렬·그래프 변환<br/>filterGraph / layout"]
    gate ==>|SEARCH| output["화면·링크 출력<br/>list / svg / link"]
    shape ==> output
-->

![열린 노트와 검색어가 연결·제외 설정과 함께 Wiki에 요청되고 제외·존재 검사를 지나 그래프, 목록과 링크로 출력되는 처리 흐름](assets/plugin-data-pipeline.svg)

<!-- DIAGRAM:END -->

##### Failure and Recovery

- **Wiki Source**: a note that differs from the collected version is shown with a remark, and one that this vault lacks is hidden. Vault events send nothing; `rename` and `delete` take the note out of the panel and drop kept answers, as the refresh command, a saved setting and an age of five minutes do. One related-notes request runs at a time, and of the notes opened meanwhile only the last is asked for. A failed request is not repeated by itself.
- **Race Conditions & Superseded Requests**: both `RelatedNotesPlugin.refresh` and `SearchModal.search` guard async completions with unique `Symbol` tickets; `RevisionCache` discards slow loads whose starting revision no longer matches.
- **Network, Credential, and Clipboard Errors**: `wiki.client` maps each failure to a fixed message without the address, the token or server text; clipboard write rejections show a Notice instead of throwing unhandled promise rejections; empty filter results show `필터 조건과 일치하는 관련 노트가 없습니다.` while keeping filter controls and legend chips usable to clear filters.
- **Settings Persistence & Unload Safety**: typed settings save on field change or tab hide (`saveTyped`); failed `saveData` calls keep pending callbacks for retry on hide/quit; `onunload` and workspace `quit` silence an active connection check.

#### Quality Scenarios

##### Scenarios

| Quality Attribute | Scenario | Target / Verification | Follow-Up Owner |
| --- | --- | --- | --- |
| Security (`REQ-0001-NFR-0001`) | Plugin runs panel lookup, semantic search or the connection check | The token goes into the request header only, errors carry no address, token or server text, no child process starts, zero background vault file writes (`wiki.unit.test.mjs`, `plugin.wiki.integration.test.mjs`, `plugin.view.integration.test.mjs`) | Frontend Engineer / Security Engineer |
| Correctness & Freshness (`REQ-0001-FR-0002`, `REQ-0001-NFR-0002`) | Open note or neighbour is edited, renamed, or deleted after the Wiki collected it | A changed note gets a remark, a missing one is hidden, and a renamed or deleted one leaves the panel at once (`wiki.unit.test.mjs`, `plugin.wiki.integration.test.mjs`) | Frontend Engineer |
| Usability & Accessibility (`REQ-0001-FR-0002`) | Keyboard-only or sidebar-focused user navigates graph, filters results, and inserts a wikilink | Graph supports `role="group"`, `tabindex`, `focus`/`blur` highlight, `Enter`/`Space`, `+`/`-`/`0`, toolbar buttons, persistent inspector, focus-preserving filter input, and `:focus-visible` outlines (`plugin.view.integration.test.mjs`, `core.unit.test.mjs`) | Frontend Engineer |
| Delivery Reliability (`REQ-0001-FR-0005`) | Maintainer pushes a numeric release tag on `main` | `.github/workflows/plugin-release.yml` verifies `main` ancestry, `manifest.json` == `package.json` == tag, lint/typecheck/tests, and post-upload asset bytes for `main.js`, `manifest.json`, and `styles.css` | Delivery Lead |

##### Trade-offs

- **Collected version vs open file**: the Wiki answers from the last collected notes, so an answer can be older than the file. The plugin says so instead of hiding the note, because the neighbours of a slightly edited note stay useful.
- **Zero-dependency custom SVG force layout vs third-party graph libraries**: implementing deterministic radial + force settling, auto-fit viewBox, and label collision avoidance in `src/core.ts` keeps `main.js` self-contained with zero runtime dependencies (`ADR-0029`), accepting a practical layout scope tuned for `1–50` related notes rather than whole-vault graphs.
- **Safe editor-only wikilink insertion vs silent disk append**: refusing to mutate vault files when no source-mode `MarkdownView` is open eliminates accidental edits to pinned or reading-mode notes, trading one-click background appending for predictable clipboard fallback.
- **Stubbed DOM integration tests vs live Electron UI automation**: the `tests/application/` suite enforces the declared `>= 90%` line coverage floor on `src/core.ts` and `main.js` (`package.json` `coverageFloors["main.js"] = 90`, `ADR-0029`) in under one second on Node 26 without Electron binaries, while live Chromium CSS rendering (such as SVG/CSS cascade verification) is guarded with explicit static CSS assertions and manual Obsidian desktop spot checks.

Domain terms used in this document: *collected* (the version of a pushed note that the Wiki has read), *spoke edge* (edge from the open note at center to a related note), *peer edge* (dashed edge between two related notes that are closer to each other than the open note is to its best match), and *BRAT* (Beta Reviewers Auto-update Tester for Obsidian).

#### Decisions and Adoption

##### Decisions

- **[ADR-0029: Plugin Build and Delivery](../02.decisions/0029-plugin-build-and-delivery.md)** (`accepted`): establishes TypeScript + `esbuild` single-file CommonJS bundling, zero runtime npm dependencies, `SecretStorage` credential storage, `oxlint`/`tsc`/`node:test` coverage verification, and numeric tag GitHub Releases for BRAT.
- **[ADR-0030: Confirmed Index Update](../02.decisions/0030-confirmed-index-update.md)** (`accepted`, withdrawn in effect by `ADR-0032`): the earlier index update through the CLI; kept because completed Specs cite it.
- **[ADR-0031: Wiki Search Source](../02.decisions/0031-wiki-search-source.md)** (`accepted`): how the plugin asks the Wiki's API and what it sends.
- **[ADR-0032: Wiki Only Search](../02.decisions/0032-wiki-only-search.md)** (`accepted`): makes the Wiki the only source and removes Qdrant, the search CLI and the index update.

##### Adoption Boundaries

Current described product version: **`Vault Related Notes` `0.9.2`** (evolved from the `0.4.0` blog-data migration baseline established in `REQ-0001` through `0.5.x` security/testing hardening, `0.6.0` confirmed index updates, `0.7.0` `DESIGN.md` alignment and UX hardening, `0.8.0` graph view and panel discovery/linking enhancements, and `0.9.0` theme contrast and personal-bundle exclusion). The Wiki-only source described here is not released yet. This is the initial canonical Architecture Description (`AD-0001`); it replaces no prior Architecture Description.

The exclusion meaning is pinned to blog-data `main` commit `c2a4a3183096fc8afb38771b40d00d43d82e3be7` (`scripts/lib/search/vault-semantic-search.mjs` blob `d0cbbc14c42443ed18be4a6fb43e5907edc3b2eb`, `scripts/lib/vault/personal-bundle.mjs` blob `82b37e4c14d4b46eaa3f471aa9fccf56a9e4a047`), recorded in `tests/application/fixtures/exclusion-contract.json`.

###### Requirement Disposition

| Requirement | Architecture Owners | Disposition |
| --- | --- | --- |
| `REQ-0001-FR-0001` | AD-0001 | Preserves reviewed bootstrap intake as the baseline product boundary for downstream specifications and architecture |
| `REQ-0001-FR-0002` | AD-0001, ADR-0029 | Implemented across `src/core.ts`, `src/main.ts`, `styles.css`, and `DESIGN.md` (related-notes panel list and upgraded SVG force graph, pin/filter/sort/safe link copy and insert, semantic search modal, exclusion parity, and SecretStorage settings) |
| `REQ-0001-FR-0003` | AD-0001 | Downstream governed documents resolve through registered Stage 99 profiles and derived traceability relations |
| `REQ-0001-FR-0004` | AD-0001, ADR-0032 | Withdrawn: no CLI is started, so no path setting exists |
| `REQ-0001-FR-0005` | AD-0001, ADR-0029 | Numeric version tag release workflow (`.github/workflows/plugin-release.yml`) builds, verifies, and publishes `main.js`, `manifest.json`, and `styles.css` for BRAT |
| `REQ-0001-FR-0006` | AD-0001, ADR-0032 | Withdrawn: the plugin updates no index |
| `REQ-0001-FR-0007` | AD-0001, ADR-0031, ADR-0032 | `src/wiki.ts` serves the panel and the search from the Wiki's API |
| `REQ-0001-NFR-0001` | AD-0001, ADR-0029, ADR-0031, ADR-0032 | Read-only token in SecretStorage only, no child process, no environment variable, fixed error messages, and zero background vault file writes |
| `REQ-0001-NFR-0002` | AD-0001, ADR-0029, ADR-0031, ADR-0032 | Consumes Wiki answers read-only in memory without persisting note content or secrets in `data.json` |
| `REQ-0001-NFR-0003` | AD-0001, ADR-0029 | Uses Obsidian `Notice` and developer console observability with zero telemetry under desktop-only scope |
