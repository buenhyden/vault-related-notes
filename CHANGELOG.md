# Changelog

All notable changes to **Vault Related Notes** are documented in this file.
Plugin releases are published as GitHub Releases via `.github/workflows/plugin-release.yml` when a numeric version tag matching `manifest.json` and `package.json` is pushed on `main`.

## [Unreleased]

### Added
- **display:** The panel, the graph and the search show characters that cannot be seen, such as a zero-width space or a text-direction override, as their code (`[U+200B]`). Opening, copying and inserting a link still use the original text

### Changed
- **search:** Related notes and semantic search come from the Wiki's HTTPS API. The Wiki address and its read-only token live in SecretStorage only, and the plugin reads no environment variable
- **panel:** A note that changed after the Wiki collected it is shown with a remark, and a note that this vault lacks is hidden. Saving, creating, renaming or deleting a note sends nothing; opening or unpinning a note, refreshing and saving a setting ask

### Removed
- **search:** The Qdrant connection, the vault's search CLI, the local Ollama address and their settings. The plugin starts no other program
- **index:** The `노트 색인 갱신` command, buttons and window; the Wiki collects pushed notes itself
- **settings:** On its first start this version deletes the stored Qdrant address, Basic account and read key from SecretStorage. Going back to `0.9.2` or earlier needs them entered again

## [0.9.2] - 2026-12-30

### Fixed
- **search:** The personal-bundle rule matches `R-Personal-Briefing` with `\` as well as `/`, as the vault's search CLI does since blog-data `ba25d60c26`. Notes stored with `\` were never shown; now the connection check does not use such a chunk as its sample, and the panel does not count it as withheld

## [0.9.1] - 2026-12-30

### Fixed
- **contrast:** Text on active buttons, the inline action and the `링크됨` badge stays readable when a CSS snippet makes the theme background translucent, such as a wallpaper snippet (since 0.9.0 the text took that translucent colour)

## [0.9.0] - 2026-12-30

### Changed
- **privacy:** The panel and the semantic search always hide the personal bundle (`R-Personal-Briefing`, any parent folder and letter case), even with no exclusion pattern, as the vault's search CLI does since blog-data `c9b2decaec`
- **graph:** Edges are drawn at full opacity; line width alone shows the similarity, now for the dashed peer lines too
- **ui:** Buttons, selects and legend chips are at least 24px high (WCAG 2.5.8)

### Fixed
- **contrast:** Excerpts, hints, meta text, links, active buttons, the `링크됨` badge, graph nodes and edges, input borders and focus rings meet WCAG 2.2 AA in the default and Minimal themes, light and dark; theme colours stay the base and are mixed with the theme's text colour
- **contrast:** `prefers-contrast: more` now also takes effect when a theme sets every colour variable
- **ui:** The inline action button shows its accent style instead of Obsidian's default button style
- **settings:** `연결 확인` no longer takes a leftover personal-bundle chunk as its sample note, which would have reported a healthy index as an old format

## [0.8.0] - 2026-12-30

### Added
- **graph:** Added canvas toolbar (`+`, `−`, `맞춤`, `라벨`, `피어선`), auto-fit viewBox (`core.fitViewBox`), deterministic label collision avoidance (`core.labelOffsets`), score-proportional spoke edge width/opacity (`core.edgeStyle`), dynamic top-level folder coloring (`core.folderGroup` + `vrn-cat-1..4`), interactive legend filter chips, right-click node context menu, and a persistent compact node detail inspector strip with quick actions (`열기`, `새 탭`, `링크 복사`, `링크 삽입`)
- **panel:** Added panel pin toggle (`고정`/`고정됨`, following rename and clearing on delete), `미링크만` filter synced across list and graph modes, client-side sort selector (`유사도순`/`미링크 우선`/`제목순`/`경로순`) and live keyword filter (`결과 필터…`), plus per-item wikilink copy (`복사`) and safe `링크 삽입` (inserts at the active editable `MarkdownView` cursor for the source note, or safely falls back to clipboard copy without background file writes)

## [0.7.0] - 2026-12-30

### Added
- **design:** Initialized root `DESIGN.md` and aligned `styles.css` with `buenhyden/hy.design-system` (`v3.16.3`, `console` archetype / `Operate` mode) fallback tokens under Obsidian host CSS variable priority, with `>= 12px` metadata readability floor, `word-break: keep-all`, `:focus-visible` outlines, and `prefers-contrast: more` support
- **settings/panel:** Added `표시할 관련 노트 수` (`1–50`, default `10`) and `최소 유사도` (`0–1`, default `0`) settings, plus `노트 색인 갱신` command palette, panel `⋯` menu, and inline stale-index banner buttons sharing the confirmed preview-and-modal workflow
- **search:** Added matched excerpt rendering (`showExcerpt`), hover preview, and drag-to-link support to the semantic search modal
- **docs:** Graduated the QA & CI/CD operations guide (`GDE-0003`) to `active`

### Fixed
- **search/settings:** Added a 30-second default timeout and `AbortController` cancellation for semantic search (`query`) CLI processes on new query, modal close, invalidation, settings tab close, or plugin unload
- **graph:** Tracked active `pointerId` and primary-button checks during node drag and background pan, separated macOS `Cmd`-only vs `Ctrl`/`Meta` new-tab modifiers, changed the graph SVG role to `group` with `aria-label`, and added keyboard `focus`/`blur` neighborhood highlighting, `Space` activation, and `+`/`-`/`0` zoom/reset controls

## [0.6.0] - 2026-12-28

### Added
- **settings:** `노트 색인 갱신` shows how many notes changed or are gone and, after a confirmation, updates the index through the search CLI. It can also remove notes that are gone, and it can be stopped
- **settings:** `색인용 환경 파일` names the file from which the search CLI loads its write key. The plugin passes only its path

### Changed
- **security:** The plugin may now start an index update when the user confirms it. The panel and the search stay read-only, and the plugin still never reads or passes on a write key

## [0.5.4] - 2026-12-26

### Changed
- **panel:** Vectors are requested only for the notes that are shown, so the Qdrant server sends much less data for each note

## [0.5.3] - 2026-12-25

### Added
- **settings:** The `의미 검색 확인` button runs one search through the CLI, Ollama and Qdrant
- **settings:** A field shows when an environment variable supplies its value

### Changed
- **settings:** `연결 확인` also runs the vector search that the panel needs, not only a read, and fails when the collection is absent
- **settings:** Typed text is saved on leaving the field or closing the settings, not on every keystroke
- **settings:** The descriptions no longer use private server names

### Fixed
- **settings:** A failed save shows a notice and is tried again on closing the settings
- **errors:** A failed Qdrant request shows the server's reason, without credentials, and explains a timeout

## [0.5.2] - 2026-12-25

### Fixed
- **graph:** A right or middle click on a node, or a press that the system cancels, no longer opens the note
- **links:** A refused clipboard now shows a notice instead of failing silently

### Changed
- **tests:** The integration tests run the plugin's views on a fake DOM, and `main.js` has its own coverage floor of 90% (`coverageFloors` in `package.json`)
- **qa/ci:** Eliminated redundant `tsc --noEmit` in `npm test` (with explicit `npm run typecheck` in `plugin-release.yml`), added single-pass `npm run check`, included `.github/scripts/` in `validation_impact.py` and `plugin-pre-push`, preserved `version-drift` on derived manifest/lockfile changes, tightened `ci-global.yml` `pre-commit` timeout (`90m` → `20m`), aligned `.github/SECURITY.md` and `repo_metadata.py` to derived `main`-only support, and fixed Windows `.workspace-env` detection plus `commit.template` guidance in `setup-environment.sh`
- **review/tests:** Expanded `triage-pr-review.mjs` high-risk surfaces (including `src/core.ts`, `styles.css`, `package*.json`, `esbuild.config.mjs`, security configs, `.agents/**`, `.claude/`, `.codex/`, `docs/00.workspace/`, and `previous_filename` rename detection), migrated PR triage tests to native Node 26 `tests/application/triage-pr-review.unit.test.mjs`, added unit tests for `isVaultMarkdownPath`, `isSearchRow`, HTTP 404/missing-SHA handling, and `manifest.json`↔`package.json` version sync (34 total tests, 100% `src/core.ts` line coverage), deduplicated `PULL_REQUEST_TEMPLATE.md` risk/verification sections, and removed deprecated `reviewers` from `.github/dependabot.yml` (routed via `CODEOWNERS`)
- **review:** Added automated PR size (`size/XS`–`size/XL`, excluding lockfiles) and `review/high-risk` triage to `.github/workflows/labeler.yml` via trusted-base `.github/scripts/triage-pr-review.mjs`, expanded `.github/CODEOWNERS` with plugin product paths, added Code Review Focus and plugin security invariants to `.github/PULL_REQUEST_TEMPLATE.md`, and documented Code Review Guidelines in `CONTRIBUTING.md`
- **tests:** Split `tests/application/` into fast zero-build unit tests (`core.unit.test.mjs`, 19 tests), isolated bundle integration tests (`plugin.integration.test.mjs`, 7 tests), and shared `helpers.mjs` with `npm run test:unit` and `npm run test:integration`
- **hooks:** Added `plugin-lint` (`oxlint`) at `pre-commit` and `plugin-pre-push` (`typecheck` + `test:unit`) at `pre-push` for instant local feedback on plugin changes
- **ci:** Aligned PR workflow triggers to `main`-only for derived workspace mode, added `npm run lint` to `plugin-release.yml`, standardized `npm ci --ignore-scripts` in CI jobs, and retired unused root legacy configs (`.hadolint.yaml`, `.readthedocs.yaml`)
- **docs:** Refreshed root `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `.env.example`, Stage 00/05 QA and CI/CD docs, and test surface indexes

## [0.5.1] - 2026-12-10

### Security
- Store Qdrant HTTPS URL, Basic credential, and read-only API key exclusively in Obsidian `SecretStorage` or user environment variables (`data.json` legacy URL migration included)
- Enforce `file_sha256` current-file verification and cache invalidation across related-notes panel and semantic search modal

## [0.5.0] - 2026-12-09

### Added
- Migrated `vault-related-notes` 0.4.0 behaviour into standalone TypeScript (`esbuild`) repository with configurable search CLI path (`검색 CLI 경로`)
- Added tagged GitHub Release workflow (`.github/workflows/plugin-release.yml`) publishing `main.js`, `manifest.json`, and `styles.css` for Obsidian BRAT installation and updates
