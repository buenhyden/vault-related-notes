---
title: "Vault Related Notes Architecture Description"
version: "1.2.0"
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

Vault Related Notes (`0.9.2`) is a desktop-only (`isDesktopOnly: true`) Obsidian (`1.5.0+`) plugin that discovers related notes for the open Markdown note from a read-only Qdrant vector index, runs free-text semantic search through the vault's local search CLI (`query`), and runs an explicit user-confirmed index update (`index`, optionally `--prune`) through that same CLI.

Intended readers are maintainers, architects, QA inspectors, operators, and AI agents reviewing the plugin's module boundaries, runtime data flows, security boundaries, and requirement traceability.

External actors and systems across the plugin boundary:

- **Obsidian Desktop Host (Electron)**: supplies `Plugin`, `ItemView`, `Modal`, `PluginSettingTab`, `MarkdownView`, `Menu`, `Notice`, `Workspace`, `Vault`, `MetadataCache`, `FileManager`, `SecretStorage`, `requestUrl`, and host theme CSS custom properties.
- **External Qdrant HTTPS Endpoint**: serves read-only vector/payload queries (`/points/scroll`, `/points/query`, `/points`) authenticated with an optional Basic proxy credential and a read-only Qdrant API key (JWT).
- **Wiki HTTPS API (optional, off by default)**: answers `/v1/related` and `/v1/search` for the source setting `Wiki`, authenticated with a read-only token.
- **Local Vault Search CLI (`scripts/ops/vault-semantic-search.mjs` or configured path) & Local Node.js Runtime**: spawned by the plugin as a child process for `query --json` (read-only) and confirmed `index` (using `--env-file=<path>` so Node loads write credentials directly from the user's env file).
- **Local Ollama Instance**: reached exclusively by the local search CLI to embed search queries or index chunks; the plugin itself never calls Ollama directly.
- **GitHub Releases & Obsidian BRAT**: distribute the three release assets (`main.js`, `manifest.json`, `styles.css`) published from numeric version tags on `main`.

##### Constraints

- **Zero external runtime npm dependencies ([ADR-0029](../02.decisions/0029-plugin-build-and-delivery.md))**: `esbuild` bundles `src/core.ts`, `src/wiki.ts` and `src/main.ts` into a single CommonJS `main.js` with only `obsidian`, `electron`, `@codemirror/*`, `@lezer/*`, and `node:*` built-ins external; no third-party runtime packages or external design-system npm packages are shipped.
- **Strict read-only credential boundary & confirmed-only indexing ([ADR-0030](../02.decisions/0030-confirmed-index-update.md), `REQ-0001-NFR-0001`)**: Qdrant HTTPS URL, Basic credential, and read-only API key are read only from Obsidian `SecretStorage` or user environment variables (`data.json` stores no secrets). The plugin never reads, stores, displays, or passes a Qdrant write/admin key; confirmed `index` passes only `--env-file=<path>` with a minimal Node runtime environment (`core.indexEnv`).
- **No background vault file mutations**: wikilink insertion (`insertOrCopyLink`) writes via `editor.replaceSelection` only when an editable `MarkdownView` (`getMode() === "source"`) matching the displayed source note is open; otherwise it falls back safely to clipboard copy with a Notice and never calls `vault.modify`, `vault.process`, or `fs.writeFile`.
- **No telemetry and no undocumented network egress (`REQ-0001-NFR-0003`)**: observability uses Obsidian `Notice` and the developer console; all network calls target only the validated HTTPS Qdrant endpoint (or local CLI child process) and, only while the user has chosen it, the validated HTTPS Wiki address ([ADR-0031](../02.decisions/0031-wiki-search-source.md)).
- **Desktop-only runtime and Design System compliance**: requires `FileSystemAdapter` for CLI execution; UI styling (`styles.css` + root `DESIGN.md`) keeps Obsidian host CSS custom properties primary with scoped `--vrn-*` `hy.design-system` (`v3.16.3`, `console` / `Operate` mode) Daylight/Midnight fallbacks, `:focus-visible` focus rings, `>= 12px` metadata floor, and `prefers-reduced-motion` / `prefers-contrast` support.

#### Structure

##### Building Blocks

Solution strategy: separate pure deterministic logic (`src/core.ts`, zero Obsidian imports) from the Obsidian UI and process-integration adapter (`src/main.ts`) so pure logic is unit-tested directly by Node 26 without mocks while the built CommonJS `main.js` bundle is verified end-to-end against a lightweight fake Obsidian DOM harness (`tests/application/`).

```text
Title: Vault Related Notes v0.9.2 Component Architecture
Type: Static Component and Boundary Diagram
Scope: Delivered Obsidian desktop plugin bundle (main.js + styles.css + manifest.json)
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
  |  | - RelatedNotesPlugin (lifecycle, pin,     |---->| - readConfig, cliEnv,     |  |
  |  |   SHA-256 isCurrent, spawnCli, link ops)  |     |   indexEnv, qdrantUrl     |  |
  |  | - RelatedView (list, filter/sort,         |     | - client, related,        |  |
  |  |   SVG force graph, toolbar, legend chips, |     |   checkSearch, groupByNote|  |
  |  |   node menu, persistent inspector)        |     | - filterAndSort,          |  |
  |  | - SearchModal (abortable CLI query)       |     |   filterGraph, folderGroup|  |
  |  | - IndexModal (dry-run confirmation)       |     | - forceLayout, fitViewBox,|  |
  |  | - RelatedSettingTab (SecretStorage, checks)|    |   labelOffsets, edgeStyle |  |
  |  +-------------------------------------------+     | - RevisionCache, excluded |  |
  |        |                              |            +---------------------------+  |
  +--------|------------------------------|-------------------------------------------+
           | HTTPS POST (read-only key)   | child_process.spawn (Node)
           v                              v
  (Qdrant HTTPS API)          (Local Vault Search CLI) ---> (Local Ollama / Qdrant)
```

| Building Block | Location | Responsibility | Owning Role |
| --- | --- | --- | --- |
| Pure Core Logic | `src/core.ts` | URL/config/env sanitization, Qdrant read-only client, single-contract `related` lookup, `RevisionCache`, CLI exclusion/JSON/row validation, client-side filtering/sorting, dynamic folder grouping, force layout, auto-fit viewBox, label collision avoidance, edge styling, and wikilink formatting | Frontend Engineer |
| Wiki Source | `src/wiki.ts` | Wiki API client with contract, status and timeout checks, exclusion mapping, related notes, search and connection check | Frontend Engineer |
| Plugin Controller & Views | `src/main.ts` | `RelatedNotesPlugin` lifecycle, SecretStorage & legacy URL migration, SHA-256 local freshness checks (`isCurrent`), panel pin state, safe `insertOrCopyLink` / `copySingleLink`, `RelatedView` (list + interactive SVG graph + toolbar + legend chips + context menu + inspector), `SearchModal`, `IndexModal`, `RelatedSettingTab`, and abortable/timeout-bounded `spawnCli` | Frontend Engineer |
| Scoped Stylesheet & Design System | `styles.css`, `DESIGN.md` | Obsidian host-variable-first styling with scoped `--vrn-*` Daylight/Midnight `console` tokens (`vrn-inbox`, `vrn-zk`, `vrn-para`, `vrn-cat-1..4`, `vrn-other`), accessibility outlines, reduced motion, and high-contrast overrides | Frontend Engineer |
| Release Manifest & Build Config | `manifest.json`, `esbuild.config.mjs` | Obsidian plugin metadata (`id`, `version`, `minAppVersion`, `isDesktopOnly: true`) and deterministic single-file CommonJS production bundling | Frontend Engineer |

##### Interfaces

All external boundaries are narrow, validated, and read-only unless explicitly confirmed by the user in `IndexModal`.

| Interface | Producer | Consumer | Contract | Failure |
| --- | --- | --- | --- | --- |
| Qdrant Collection Read API (`/points/scroll`, `/points/query`, `/points`) | External Qdrant HTTPS service | `core.client`, `core.related`, `core.checkSearch` | HTTPS-only URL (no userinfo/query/fragment), optional Basic auth + read-only `api-key`; payloads carry `path`, `title`, `heading`, `text`, `embed_contract`, `file_sha256`; single dominant `embed_contract` per note; vectors fetched only for shown items | Login HTML page, HTTP 404 (`null`), non-2xx HTTP status, or timeout throws credential-redacted Korean error (`core.failureReason`) and shows Notice |
| Wiki API (`/v1/related`, `/v1/search`, contract 1) | Wiki HTTPS service | `wiki.client`, `wiki.related`, `wiki.search`, `wiki.check` | HTTPS-only URL and Bearer token from SecretStorage; sends path, search text, project and exclusions; rows checked for `path`, `similarity`, `content_sha256` | No token, another major contract version, a missing contract header, an unknown status, a non-2xx status or 30 s without an answer throws a Korean error without address, token or server text |
| Vault Search CLI (`query --json --limit 30 --vault <vault> -- <text>`) | Local search CLI script | `RelatedNotesPlugin.runCli`, `SearchModal`, `RelatedSettingTab` | Minimal read-only env (`core.cliEnv`: never passes write/admin keys); stdout JSON array validated by `core.isSearchRow`; default 30s timeout and `AbortController` cancellation | Missing script, non-desktop adapter, `ENOENT`, timeout, abort, non-zero exit, or schema mismatch rejects cleanly without crashing the modal |
| Vault Search CLI (`index --vault=<vault> [--prune] [--dry-run]`) | Local search CLI script (Node `--env-file=<path>`) | `RelatedNotesPlugin.updateIndex`, `IndexModal` | Triggered only on user action; minimal Node-only env (`core.indexEnv`); `--prune --dry-run` preview first, then confirmed `index` (`--prune` optional); stdout validated by `core.indexSummary` | Missing env file, zero-file vault guard, user cancel, abort (`중지`), or incompatible summary halts safely and invalidates panel cache if execution started |
| Obsidian Workspace & Editor API | Obsidian desktop host | `RelatedView`, `RelatedNotesPlugin` | `SecretStorage` for URL/Basic/read-key, `MetadataCache.resolvedLinks` for bidirectional link state, `Vault.readBinary` for SHA-256 verification, `MarkdownView` (`getMode() === "source"`) `editor.replaceSelection` for safe insertion | Unavailable SecretStorage disables secret inputs without corrupting legacy URL; missing/preview/mismatched editor falls back to clipboard copy with Notice |
| BRAT GitHub Release Asset Contract | `.github/workflows/plugin-release.yml` | Obsidian BRAT client | Numeric tag matching `manifest.json` and `package.json` publishes `main.js`, `manifest.json`, and `styles.css` with post-upload byte verification | Tag/manifest mismatch, non-`main` commit, or check failure aborts release publication |

#### Runtime Behavior

##### Normal Flow

1. **Plugin Startup (`onload`)**: loads non-secret `Settings` from `data.json`, normalizes `limit` (`1–50`) and `minScore` (`0–1`), migrates any legacy `url` to `SecretStorage` (only removing it from `data.json` once secured or matched by env), deletes retired `LEGACY_SECRETS` without reading them, registers `RelatedView`, hover-link source, ribbon icon, 5 commands (`open`, `refresh`, `search`, `index-update`, `copy-links`), and workspace/vault listeners (`create` deferred until `onLayoutReady`).
2. **Related Notes Lookup & Rendering (`refresh` → `RelatedView`)**: resolves either the pinned Markdown note (`pinnedPath`) or the active Markdown note, checks `RevisionCache`, queries Qdrant via `core.related` under the note's dominant `embed_contract`, verifies every source and neighbour chunk's `file_sha256` against local `Vault.readBinary`, filters by `exclude` and `minScore`, always drops the personal bundle (`R-Personal-Briefing`) whatever `exclude` says, fetches vectors only for kept neighbours to compute peer edges, and renders either List mode or interactive SVG Graph mode.
3. **Client-Side Discovery & Graph Exploration**: live keyword filter (`결과 필터…`), `미링크만` toggle, and sort selector (`유사도순`/`미링크 우선`/`제목순`/`경로순`) operate purely client-side over cached results via `core.filterGraph` (re-rendering only `.vrn-body` to preserve filter input focus). Graph mode lays out nodes deterministically (`core.forceLayout`), auto-fits the canvas (`core.fitViewBox`), separates colliding labels (`core.labelOffsets`), weights spoke edges by score (`core.edgeStyle`), colors top-level folders (`core.folderGroup`), scopes legend chips (`hiddenGroups`, `이미 링크됨`) to Graph mode, and updates the persistent `.vrn-inspector` strip and right-click `Menu`.
4. **Safe Wikilink Copy & Insertion**: `copySingleLink` writes `core.wikilink(item)` to the clipboard; `insertOrCopyLink` checks the active `MarkdownView` (or open `"markdown"` leaves when sidebar-focused) for `file.path === sourceFile.path && getMode() === "source"` and calls `editor.replaceSelection`, falling back to clipboard copy with Notice otherwise.
5. **Semantic Search & Confirmed Indexing**: `SearchModal` spawns `query --json` with a 30s timeout and aborts any prior in-flight process on new query, invalidation, modal close, or unload, hiding unverified/stale rows and offering an inline `.vrn-inline-action` button. `startOrStopIndex` runs `--prune --dry-run`, opens `IndexModal` with changed/deleted counts, executes `index` only after explicit user choice, and synchronizes `중지` labels across settings, panel, and search modals while running.

###### Plugin Lifecycle Diagram

`onload` merges `data.json` over `DEFAULTS` and registers the view, commands and events.
`file-open` starts a lookup; a vault `create`, `modify`, `rename` or `delete` event clears the
cache first. `isCurrent` compares the local file's SHA-256 with the indexed one.

<!-- DIAGRAM:START id="plugin-runtime-lifecycle" type="sequence"
mermaid:
sequenceDiagram
    participant V as RelatedView
    participant O as Obsidian
    participant P as RelatedNotesPlugin
    participant C as core.ts
    participant Q as Qdrant
    O->>P: onload()
    P->>P: DEFAULTS + data.json
    P->>O: register view/events
    O->>P: file-open
    opt 캐시에 결과가 없을 때
        P->>C: core.related()
        C->>Q: POST /points/*
        Q->>C: payload
        C->>P: isCurrent()
        C->>P: items, edges
    end
    P->>V: render()
    O->>P: onunload()
-->

![Obsidian이 플러그인을 초기화하고 file-open 이벤트로 Qdrant를 조회해 패널에 결과를 그린 뒤 onunload로 끝나는 순서](assets/plugin-runtime-lifecycle.svg)

<!-- DIAGRAM:END -->

###### Plugin Data Pipeline Diagram

A saved setting or secret wins over an environment variable. The panel reads Qdrant itself; the
semantic search parses the CLI's JSON. Both pass the exclusion and freshness check before
anything is shown.

<!-- DIAGRAM:START id="plugin-data-pipeline" type="architecture"
mermaid:
flowchart LR
    note["열린 노트<br/>active / pinned"] ==> related["벡터 조회<br/>core.related"]
    saved["설정·비밀값<br/>settings / env"] ==> config["설정 병합<br/>readConfig / cliEnv"]
    query["검색어<br/>SearchModal"] ==> cli["CLI 실행·파싱<br/>parseCliJson"]
    config ==> related
    config ==> cli
    related ==> gate["제외·최신성 검사<br/>excluded / isCurrent"]
    cli ==> gate
    gate ==>|PANEL| shape["정렬·그래프 변환<br/>filterGraph / layout"]
    gate ==>|SEARCH| output["화면·링크 출력<br/>list / svg / link"]
    shape ==> output
-->

![열린 노트와 검색어가 병합된 설정으로 조회되고 제외·최신성 검사를 지나 그래프, 목록과 링크로 출력되는 처리 흐름](assets/plugin-data-pipeline.svg)

<!-- DIAGRAM:END -->

##### Failure and Recovery

- **Wiki Source**: a note that differs from the collected version is shown with a remark, and one that this vault lacks is hidden. Vault events send nothing; `rename` and `delete` take the note out of the panel and drop kept answers, as the refresh command, a saved setting and an age of five minutes do. One related-notes request runs at a time, and of the notes opened meanwhile only the last is asked for. A failed request is not repeated by itself.
- **Stale, Modified, or Missing Vault Files**: SHA-256 mismatch hides affected candidates and displays a stale-index notice with an inline confirmed-update action (`노트 색인 갱신`). Any `create`, `modify`, `rename`, or `delete` vault event increments `RevisionCache` revision, invalidates open `SearchModal` results, updates or clears `pinnedPath`, and triggers a fresh lookup.
- **Race Conditions & Superseded Requests**: both `RelatedNotesPlugin.refresh` and `SearchModal.search` guard async completions with unique `Symbol` tickets; `RevisionCache` discards slow loads whose starting revision no longer matches; `spawnCli` guards settlement with a single-fire `finish()` helper and kills aborted or timed-out child processes cleanly.
- **Network, Credential, and Clipboard Errors**: `core.failureReason` strips Basic auth, decoded credentials, and API keys from any server error text before surfacing a 200-character message; clipboard write rejections show a Notice instead of throwing unhandled promise rejections; empty filter results show `필터 조건과 일치하는 관련 노트가 없습니다.` while keeping filter controls and legend chips usable to clear filters.
- **Settings Persistence & Unload Safety**: typed settings save on field change or tab hide (`saveTyped`); failed `saveData` calls keep pending callbacks for retry on hide/quit; `onunload` and workspace `quit` abort active settings checks and index/query child processes.

#### Quality Scenarios

##### Scenarios

| Quality Attribute | Scenario | Target / Verification | Follow-Up Owner |
| --- | --- | --- | --- |
| Security (`REQ-0001-NFR-0001`) | Plugin runs panel lookup, semantic search, or confirmed index update when write/admin keys exist in parent env or legacy storage | Zero write-key reads or env leakage (`core.cliEnv`/`core.indexEnv` unit tests), redacted HTTP errors, `--env-file` delegation, zero background vault file writes (`plugin.view.integration.test.mjs`, `plugin.index.integration.test.mjs`) | Frontend Engineer / Security Engineer |
| Correctness & Freshness (`REQ-0001-FR-0002`, `REQ-0001-NFR-0002`) | Open note or neighbour is edited, renamed, or deleted after indexing | Stale/deleted items are withheld via SHA-256 check, cache invalidates immediately, and stale menu copies are blocked (`core.unit.test.mjs`, `plugin.integration.test.mjs`) | Frontend Engineer |
| Usability & Accessibility (`REQ-0001-FR-0002`) | Keyboard-only or sidebar-focused user navigates graph, filters results, and inserts a wikilink | Graph supports `role="group"`, `tabindex`, `focus`/`blur` highlight, `Enter`/`Space`, `+`/`-`/`0`, toolbar buttons, persistent inspector, focus-preserving filter input, and `:focus-visible` outlines (`plugin.view.integration.test.mjs`, `core.unit.test.mjs`) | Frontend Engineer |
| Delivery Reliability (`REQ-0001-FR-0005`) | Maintainer pushes a numeric release tag on `main` | `.github/workflows/plugin-release.yml` verifies `main` ancestry, `manifest.json` == `package.json` == tag, lint/typecheck/tests, and post-upload asset bytes for `main.js`, `manifest.json`, and `styles.css` | Delivery Lead |

##### Trade-offs

- **Two-round Qdrant fetch vs payload size**: `core.related` requests up to `limit * 8` candidate chunks with `with_vector: false` and fetches vectors via `/points` only for the final shown notes (when `>= 2`), reducing network bandwidth dramatically at the cost of one extra lightweight POST when peer edges are needed.
- **Zero-dependency custom SVG force layout vs third-party graph libraries**: implementing deterministic radial + force settling, auto-fit viewBox, and label collision avoidance in `src/core.ts` keeps `main.js` self-contained with zero runtime dependencies (`ADR-0029`), accepting a practical layout scope tuned for `1–50` related notes rather than whole-vault graphs.
- **Safe editor-only wikilink insertion vs silent disk append**: refusing to mutate vault files when no source-mode `MarkdownView` is open eliminates accidental edits to pinned or reading-mode notes, trading one-click background appending for predictable clipboard fallback.
- **Stubbed DOM integration tests vs live Electron UI automation**: the `tests/application/` suite enforces the declared `>= 90%` line coverage floor on `src/core.ts` and `main.js` (`package.json` `coverageFloors["main.js"] = 90`, `ADR-0029`) in under one second on Node 26 without Electron binaries, while live Chromium CSS rendering (such as SVG/CSS cascade verification) is guarded with explicit static CSS assertions and manual Obsidian desktop spot checks.

Domain terms used in this document: *chunk* (an indexed section of a Markdown note stored as a Qdrant point), *embedding contract* (`embed_contract` string identifying model, chunker, and schema compatibility), *spoke edge* (edge from the open note at center to a related note), *peer edge* (dashed edge between two related notes whose vectors are closer than the best match floor), and *BRAT* (Beta Reviewers Auto-update Tester for Obsidian).

#### Decisions and Adoption

##### Decisions

- **[ADR-0029: Plugin Build and Delivery](../02.decisions/0029-plugin-build-and-delivery.md)** (`accepted`): establishes TypeScript + `esbuild` single-file CommonJS bundling, zero runtime npm dependencies, read-only Qdrant HTTPS + local search CLI query boundaries, `SecretStorage` credential storage, `oxlint`/`tsc`/`node:test` coverage verification, and numeric tag GitHub Releases for BRAT.
- **[ADR-0030: Confirmed Index Update](../02.decisions/0030-confirmed-index-update.md)** (`accepted`): amends `ADR-0029` to permit user-confirmed CLI `index` execution via `--dry-run` preview, `IndexModal` confirmation, and `--env-file` delegation so the plugin never reads, stores, or passes a write key.
- **[ADR-0031: Wiki Search Source](../02.decisions/0031-wiki-search-source.md)** (`accepted`): extends `ADR-0029` with an optional second source, off by default, for related notes and semantic search.

##### Adoption Boundaries

Current described product version: **`Vault Related Notes` `0.9.2`** (evolved from the `0.4.0` blog-data migration baseline established in `REQ-0001` through `0.5.x` security/testing hardening, `0.6.0` confirmed index updates, `0.7.0` `DESIGN.md` alignment and UX hardening, `0.8.0` graph view and panel discovery/linking enhancements, and `0.9.0` theme contrast and personal-bundle exclusion). This is the initial canonical Architecture Description (`AD-0001`); it replaces no prior Architecture Description.

The exclusion meaning and the consumed CLI contract are pinned to blog-data `main` commit `c2a4a3183096fc8afb38771b40d00d43d82e3be7` (`scripts/lib/search/vault-semantic-search.mjs` blob `d0cbbc14c42443ed18be4a6fb43e5907edc3b2eb`, `scripts/lib/vault/personal-bundle.mjs` blob `82b37e4c14d4b46eaa3f471aa9fccf56a9e4a047`), recorded in `tests/application/fixtures/exclusion-contract.json`.

###### Requirement Disposition

| Requirement | Architecture Owners | Disposition |
| --- | --- | --- |
| `REQ-0001-FR-0001` | AD-0001 | Preserves reviewed bootstrap intake as the baseline product boundary for downstream specifications and architecture |
| `REQ-0001-FR-0002` | AD-0001, ADR-0029 | Implemented across `src/core.ts`, `src/main.ts`, `styles.css`, and `DESIGN.md` (related-notes panel list and upgraded SVG force graph, pin/filter/sort/safe link copy and insert, semantic search modal, exclusion parity, and SecretStorage settings) |
| `REQ-0001-FR-0003` | AD-0001 | Downstream governed documents resolve through registered Stage 99 profiles and derived traceability relations |
| `REQ-0001-FR-0004` | AD-0001, ADR-0029 | Configurable `검색 CLI 경로` resolved by `core.cliScript` as default vault script, vault-relative path, or explicit absolute path |
| `REQ-0001-FR-0005` | AD-0001, ADR-0029 | Numeric version tag release workflow (`.github/workflows/plugin-release.yml`) builds, verifies, and publishes `main.js`, `manifest.json`, and `styles.css` for BRAT |
| `REQ-0001-FR-0006` | AD-0001, ADR-0030 | Confirmed-only `노트 색인 갱신` flow (`updateIndex` + `IndexModal`) previews via `--prune --dry-run` and runs CLI `index` only after user confirmation |
| `REQ-0001-FR-0007` | AD-0001, ADR-0031 | `검색 방식` setting; `src/wiki.ts` serves the panel and the search from the Wiki's API when chosen |
| `REQ-0001-NFR-0001` | AD-0001, ADR-0029, ADR-0030, ADR-0031 | Enforces read-only Qdrant key usage, `--env-file` delegation without reading or forwarding write keys, SecretStorage-only secrets, credential redaction, and zero background vault file writes |
| `REQ-0001-NFR-0002` | AD-0001, ADR-0029, ADR-0031 | Consumes Qdrant payloads or Wiki answers read-only in memory without persisting note content or secrets in `data.json` |
| `REQ-0001-NFR-0003` | AD-0001, ADR-0029 | Uses Obsidian `Notice` and developer console observability with zero telemetry under desktop-only scope |
