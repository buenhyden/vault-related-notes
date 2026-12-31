---
title: "Plugin Structure"
version: "1.0.2"
type: "governance/workspace-architecture"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
artifact_id: "WS-AD-0003"
initial_authorization: "SPEC-0076-TSK-0002"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Plugin Structure

## 내용 계약

### 본문과 규칙

#### Context

##### Subject

The baseline description of the plugin as it exists now: its parts, boundaries, flows, invariants and accepted risks. Vault Related Notes is a desktop-only Obsidian plugin (it compares files with Node's `crypto`) that shows the notes related to the open Markdown note, and semantic search, from the Wiki's HTTPS API.

This describes the source on `main`. The release `0.9.2` is older: it still reads Qdrant and starts the vault's search CLI.

##### Audience and Boundary

Maintainers, reviewers, operators and AI agents who change the plugin. How the plugin is built, checked and released is in [Plugin Development and Delivery Workspace](0002-plugin-dev-and-delivery-workspace.md); what it must do is in `REQ-0001` in the [requirements](../../../01.requirements/README.md); how it looks is in the root `DESIGN.md`.

This description took the place of the former `AD-0001` and `ADR-0029`.

Outside the plugin:

- **Obsidian desktop** (1.5.0 or later) gives the workspace, the vault, the link index, `SecretStorage`, `requestUrl` and the theme's CSS variables.
- **The Wiki** collects the pushed notes, holds the vectors and answers `/v1/related` and `/v1/search`. Its operator is the vault's owner. The plugin starts no collection and changes nothing there.
- **GitHub Releases and BRAT** deliver `main.js`, `manifest.json` and `styles.css`.

Terms: a note is *collected* when the Wiki has read its pushed version. A *spoke* joins the open note to a related note. A *peer edge* joins two related notes that are closer to each other than the open note is to its best match.

###### Adoption Boundaries

| Requirement | Owners | Component |
| --- | --- | --- |
| `REQ-0001-FR-0001` | WS-AD-0003 | The reviewed intake is the baseline of the plugin's scope |
| `REQ-0001-FR-0002` | WS-AD-0003 | Panel, graph, search window, exclusion rule, links and settings (`src/core.ts`, `src/main.ts`, `styles.css`) |
| `REQ-0001-FR-0003` | WS-AD-0003 | Governed records resolve through the Stage 99 Registry |
| `REQ-0001-FR-0004` | WS-AD-0003, WS-ADR-0001 | Withdrawn: no search CLI is started, so no path setting exists |
| `REQ-0001-FR-0005` | WS-AD-0003 | The release workflow (`.github/workflows/plugin-release.yml`) |
| `REQ-0001-FR-0006` | WS-AD-0003, WS-ADR-0001 | Withdrawn: the plugin updates no index |
| `REQ-0001-FR-0007` | WS-AD-0003, WS-ADR-0001 | Wiki client (`src/wiki.ts`) for the panel and the search |
| `REQ-0001-NFR-0001` | WS-AD-0003, WS-ADR-0001 | Read-only token in `SecretStorage`, no child process, no environment variable, no write to the vault in the background |
| `REQ-0001-NFR-0002` | WS-AD-0003, WS-ADR-0001 | Answers stay in memory; `data.json` holds no note content and no secret |
| `REQ-0001-NFR-0003` | WS-AD-0003 | Messages inside Obsidian only, no telemetry, desktop only |

#### Structure

##### Ownership and State

| Part | Location | Holds |
| --- | --- | --- |
| Pure logic | `src/core.ts` | The address check, the exclusion rule, the vault path check, the answer cache, filter and sort, folder groups, graph layout, link text and the display of invisible characters; no Obsidian import |
| Wiki client | `src/wiki.ts` | Requests, the contract, status and time checks, the exclusions that are sent, related notes, search and the connection check; no Obsidian import |
| Plugin and views | `src/main.ts` | The life of the plugin, settings, secrets, the comparison with local files, the panel with list and graph, the search window and the settings tab |
| Styles | `styles.css` | Obsidian's variables first, scoped `--vrn-*` values as fallback |

The Frontend Engineer owns all four parts.

| Data | Source of record | In the plugin |
| --- | --- | --- |
| Notes and links | The vault and Obsidian's link index | Read only; the plugin adds a link through the editor when the user asks. Two notes count as linked when either one links to the other |
| Vectors and collected text | The Wiki | Answers in memory, reused for five minutes at most |
| Wiki address and token | Obsidian `SecretStorage` | Read for each request |
| Settings | `data.json` | The known keys only; no secret |
| List or graph | Obsidian's local storage of the vault | Read at the start |

##### Components and Flows

`src/main.ts` uses `src/wiki.ts` and `src/core.ts`; `src/wiki.ts` uses `src/core.ts`; `src/core.ts` uses neither. The tests therefore load the two lower parts without a stand-in for Obsidian.

###### Invariants

- The Wiki is the only outside address, over HTTPS. The plugin starts no program and reads no environment variable ([WS-ADR-0001](../02.decisions/0001-wiki-only-search.md)).
- A lookup or search carries the path of the open note or the search text, the project name, the exclusions and limits. It never carries note text. The token goes into the request header only.
- The personal bundle `R-Personal-Briefing` is excluded whatever the settings say: in the request, and again in the answer. An open note that is excluded is not sent.
- Every row of an answer passes the vault path check, the exclusion rule and the check that the file exists here before it is shown.
- The plugin never writes a note file. It inserts a link only into an open editor in source mode that shows the same note; otherwise it copies the link and says so. Adding the link to the file in the background was rejected, because it could change a pinned note or one in reading mode by accident.
- An error message carries no address, token or server text.
- A stored secret is never shown again; a field accepts only a new value.
- There is no telemetry. Messages appear only inside Obsidian: in the panel, the search window, the settings and notices.

The exclusion rule has the meaning of the vault's search CLI in blog-data, at commit `c2a4a3183096fc8afb38771b40d00d43d82e3be7`. `tests/application/fixtures/exclusion-contract.json` holds the commit, the source hashes and the cases.

###### Interface with the Wiki

The plugin reads major version `1` of the contract that the header `Wiki-Contract` names. A row needs `path`, `similarity` and `content_sha256`; without them the answer is refused. In a search, `similarity` can be empty, which means that only the words matched. A lookup or search always asks for 50 results, since the plugin leaves some out, and then shows the number that the user set (1–50); the search window shows 15.

The request holds only the exclusions that the API reads the same way as the plugin, except for the case of a file name (see Accepted Risks). The plugin applies every pattern to the answer anyway.

#### Runtime

##### Development and Validation

The tests load `src/core.ts` and `src/wiki.ts` directly and run the built `main.js` against a small stand-in for Obsidian. They do not start Obsidian, so the look in a real theme is checked by hand.

###### Start and Stop

On start the plugin keeps the known settings, removes the others from `data.json`, and asks `SecretStorage` to delete the five secrets of the earlier Qdrant and Ollama connection without reading them. That code removes traces of an earlier design; it can go when nobody updates from `0.9.2` or older. Unloading drops the answers and closes the search windows.

###### Related Notes

1. Opening the panel (also when Obsidian restores it at the start), opening a note, unpinning, the refresh command or a saved setting starts a lookup, for the pinned note if there is one. Changing, renaming or deleting a note sends nothing. A renamed or deleted note leaves the panel. That, the refresh command, a saved setting and an age of five minutes drop the kept answers.
2. One lookup runs at a time. Of the notes opened meanwhile, only the last one is asked for.
3. The plugin leaves out notes below the lowest similarity of the settings and notes that this vault lacks. The lowest similarity belongs to the Wiki's model: the value of the earlier Qdrant setting is not taken over, because another model gives other values.
4. It compares the SHA-256 of each local file with the collected version and says when a note changed since.
5. Filter, sort and the graph work on the answer in memory; they send nothing.

<!-- DIAGRAM:START id="plugin-runtime-lifecycle" type="process"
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

![Obsidian이 플러그인을 초기화하고 file-open 이벤트로 Wiki에 물어 패널에 결과를 그린 뒤 onunload로 끝나는 순서](../03.diagrams/plugin-runtime-lifecycle.svg)

<!-- DIAGRAM:END -->

###### Search

The search window sends the text, up to 200 characters. A new query, a saved setting, a renamed or deleted note and closing the window each drop the earlier answer. The lowest similarity does not apply to a search.

The panel and the search use the same connection and the same exclusions. Every answer passes the exclusion rule, and a note that this vault lacks is left out, before the panel sorts and draws it or the search window lists it.

<!-- DIAGRAM:START id="plugin-data-pipeline" type="process"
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

![열린 노트와 검색어가 연결·제외 설정과 함께 Wiki에 요청되고 제외·존재 검사를 지나 그래프, 목록과 링크로 출력되는 처리 흐름](../03.diagrams/plugin-data-pipeline.svg)

<!-- DIAGRAM:END -->

###### Failure

| Event | What the plugin does |
| --- | --- |
| No address or token | Sends nothing and says what is missing |
| No answer in 30 seconds | Reports it; Obsidian's request cannot be stopped, so a late answer is dropped |
| Another major version of the contract, or an unknown `status` value in the answer | Refuses the answer and names an update of the plugin |
| Any HTTP status outside 2xx, unless the next row names the cause | Refuses the answer with a fixed message: a wrong token, no right to the project, too many requests, a failure of the server, or the number of the HTTP status |
| No contract header | Refuses the answer; for the status 403 or 404 and for a login page it names the likely cause |
| The open note is not collected or not ready | Says so in the panel |
| An answer comes for a note or search that is no longer wanted | Does not show it |
| The kept answers were dropped while a lookup ran | Does not keep its answer |
| The settings close, or the plugin or Obsidian ends, during a connection check | Says nothing about the check |
| `SecretStorage` cannot encrypt on this device | Disables the secret fields; nothing is stored elsewhere |
| Saving a setting fails | Says so and tries again when the settings or Obsidian close |
| The clipboard refuses | Says so |

A failed request is not repeated by itself.

The connection check in the settings asks for one result each from a search by words only (`meaning: false`) and from the neighbours of a note that does not exist, so it does not wake the embedding model.

##### Memory and Session Binding

Not used: the plugin and the agents' memory or session files do not touch each other.

##### Provider and CI Binding

One line for the decision on build and delivery: TypeScript bundled by esbuild into one CommonJS `main.js`, without runtime dependencies, released by a version tag and installed by BRAT. Reason: types, one file that Obsidian loads, and updates without copying files. Rejected: hand-written CommonJS, which has no types, and the community plugin directory, whose review and public listing the owner did not ask for. Look again when the plugin needs another outside address, a write key or mobile support.

`obsidian`, `electron`, `@codemirror/*`, `@lezer/*` and the Node built-ins stay outside the bundle. A dependency update can change the bundle and is reviewed as a change of the plugin.

#### Verification

##### Evidence and Limits

###### Quality Scenarios

| Quality | How the structure meets it | Shown by |
| --- | --- | --- |
| Security (`REQ-0001-NFR-0001`) | One outside address, a read-only token in `SecretStorage`, fixed error messages, no child process | `core.unit.test.mjs`, `wiki.unit.test.mjs`, `plugin.integration.test.mjs`, `plugin.wiki.integration.test.mjs` |
| Data (`REQ-0001-NFR-0002`) | Answers stay in memory; `data.json` holds known settings only; no note file is written | `plugin.integration.test.mjs`, `plugin.view.integration.test.mjs` |
| Freshness (`REQ-0001-FR-0002`) | The comparison with the local file, the five-minute limit, and the removal of renamed and deleted notes | `wiki.unit.test.mjs`, `plugin.integration.test.mjs`, `plugin.wiki.integration.test.mjs` |
| Keyboard use (`REQ-0001-FR-0002`) | Focusable graph and notes, `Enter` and `Space` to open, `+`, `-` and `0` to zoom, a details area that stays | `plugin.view.integration.test.mjs` |

###### Accepted Risks

- An answer can be older than the file. The plugin says so and shows the note, because the neighbours of a slightly changed note stay useful.
- Without the Wiki there is no panel and no search.
- The graph layout is the plugin's own code. It gives the same picture for the same answer and is made for 50 notes at most and not for a whole vault. A graph library would be a runtime dependency.
- The Wiki ignores the case of a file name in an exclusion, so excluding `README.md` also leaves out `readme.md`.

#### References

##### Canonical Owners

- `REQ-0001` in the [requirements](../../../01.requirements/README.md): what the plugin must do
- [WS-ADR-0001](../02.decisions/0001-wiki-only-search.md): the Wiki as the only source
- [WS-AD-0002](0002-plugin-dev-and-delivery-workspace.md): build, checks and release
- [Design System Policy](../../04.quality/0003-design-system.md): `DESIGN.md` and its fallbacks
