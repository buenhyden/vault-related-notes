---
title: "Project Initialization Intake"
version: "1.6.0"
type: "sdlc/requirement"
status: "approved"
owner: "Product Manager"
updated: "2026-12-30"
layer: "requirements"
artifact_id: "REQ-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Project Initialization Intake

## 내용 계약

### 본문과 규칙

#### Overview

This Requirement Package records the reviewed initialization inputs for Vault Related Notes. The project owner approved it on 2026-12-09 by directing the Requirement, Spec and implementation sequence for the plugin migration. On 2026-12-22 the project owner directed that the plugin source get an owning role; the path rows under Constraints and Exclusions record it. On 2026-12-28 the project owner changed the read-only principle: the plugin may update and prune the index through the search CLI, only when the user confirms it. On 2026-12-30 the project owner directed that the vault's search and related notes move to the owner's Wiki, starting with a source that the user can choose beside the current one.

Product purpose: Show notes related to the open Obsidian note from the vault's Qdrant index, read-only, run semantic search through the vault's search CLI, and update that index through the same CLI when the user confirms it; the rest of the behaviour equals blog-data vault-related-notes 0.4.0, now maintained in its own repository and installed through BRAT.

##### Problem and Outcome

Problem: the Obsidian plugin vault-related-notes 0.4.0 lives inside the blog-data repository and is installed by copying files into the vault. It has no release of its own, BRAT cannot install or update it, and the path of the search CLI it runs is fixed.

| Kind | Statement |
| --- | --- |
| Goal | Tests fix the 0.4.0 behaviour; a tag publishes a GitHub Release with main.js, manifest.json and styles.css; BRAT installs and updates the plugin; the plugin reads or passes on no write or admin key. |
| Intended capability | Related-notes panel (list and graph) built from the open note's stored chunks; semantic search modal through the search CLI query; copy related links; exclusion patterns; settings with SecretStorage for the Basic credential and read-only key; configurable search CLI path; index update through the search CLI after the user confirms it. |

##### Stakeholders

| Stakeholder or persona | Need | Primary use case | Decision boundary |
| --- | --- | --- | --- |
| Target users | The vault operator using Obsidian desktop. | Use the scoped capabilities | Product Manager review |
| Project owner | Confirm scope, stack, security, and downstream transitions | Govern delivery from reviewed requirements | Human approval |

#### Scope

##### In Scope

| Kind | Statement |
| --- | --- |
| In scope | Related-notes panel (list and graph) built from the open note's stored chunks; semantic search modal through the search CLI query; copy related links; exclusion patterns; settings with SecretStorage for the Basic credential and read-only key; configurable search CLI path; index update through the search CLI after the user confirms it. |

##### Constraints and Exclusions

| Area | Constraint or assumption | Review owner |
| --- | --- | --- |
| Stack | app=Obsidian desktop plugin, language=TypeScript, framework=Obsidian plugin API, runtime=Obsidian desktop (Electron); Node 26 for build and tests, package manager=npm, database=not selected; reads an external Qdrant collection | System Architect |
| Integration | external services=The configured Qdrant (read-only) and the local search CLI started by the plugin, whose `index` runs only after the user confirms it; the Wiki API at the address the user sets, only while the user has chosen the Wiki as the source; no other network access. | System Architect |
| Delivery | deployment=GitHub Releases installed by BRAT, CI=GitHub Actions, release=Tagged GitHub Releases with main.js, manifest.json and styles.css | Delivery Lead |
| Implementation paths | One writer, Frontend Engineer: `src/**`, `styles.css`, `manifest.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs` | Product Manager |
| Implementation-test paths | One writer, Frontend Engineer: `tests/application/**` except `tests/application/README.md` and `tests/application/triage-pr-review.unit.test.mjs` | Product Manager |
| Independent verification paths | One writer, QA Inspector: `tests/application/README.md`, `tests/application/triage-pr-review.unit.test.mjs` and every path under `tests/` outside `tests/application/` | Product Manager |
| Assumption | All bootstrap inputs remain draft until the owning review approves them. | Product Manager |
| Non-goal | Treating bootstrap inputs as approved architecture, implementation, rollout, or operations decisions. | Product Manager |

#### Requirements

##### Functional Requirements

| Requirement ID | Statement | Rationale | Acceptance | Priority |
| --- | --- | --- | --- | --- |
| REQ-0001-FR-0001 | Preserve reviewed intake before downstream authoring. | Bootstrap inputs | AC-001 | must |
| REQ-0001-FR-0002 | Keep the behaviour of blog-data vault-related-notes 0.4.0: the related-notes panel (list and graph) built from the open note's stored chunks under one embedding contract, the semantic search modal through the search CLI `query`, copying related links, exclusion patterns with the CLI's meaning, and settings with SecretStorage for the Basic credential and read-only key. | Migration without behaviour change | AC-003 | must |
| REQ-0001-FR-0003 | Use registered profiles for every downstream governed record. | Document registry | AC-002 | must |
| REQ-0001-FR-0004 | Offer a `검색 CLI 경로` setting. Empty means `scripts/ops/vault-semantic-search.mjs` under the vault; a relative value is read from the vault root and an absolute value is used as given. | The CLI path was fixed | AC-004 | must |
| REQ-0001-FR-0005 | A pushed version tag publishes a GitHub Release carrying `main.js`, `manifest.json` and `styles.css`, and the README explains installation and updates through BRAT. | Install and update without copying files | AC-005 | must |
| REQ-0001-FR-0006 | Offer an index update in the settings. It first shows how many notes changed and how many stored notes are gone, then runs the search CLI's `index` only as the user confirms, with or without `--prune`. Nothing starts it automatically. | Update the index without a terminal | AC-006 | must |
| REQ-0001-FR-0007 | Offer a `검색 방식` setting that takes related notes and semantic search either from the current Qdrant index and search CLI, the default, or from the Wiki's API. | Move the vault's search to the Wiki after a comparison | AC-007 | must |

No concrete interface is declared in this intake. A functional or quality requirement owns each interface need and connects its contract through interface_refs; no separate IF requirement identity is issued. Concrete OpenAPI, GraphQL or Proto artifacts belong to the implementing Spec Package.

| ID | Given | When | Then | Requirement |
| --- | --- | --- | --- | --- |
| AC-001 | Reviewed initialization inputs | Bootstrap completes | This draft Requirement Package exists at the registered Stage 01 path | REQ-0001-FR-0001 |
| AC-002 | A downstream record is needed | Its governed transition is reached | The matching registered profile and trace links are used | REQ-0001-FR-0003 |
| AC-003 | The 0.4.0 test cases, ported to the TypeScript source | The plugin tests run | Every 0.4.0 case passes against the new source | REQ-0001-FR-0002 |
| AC-004 | An empty, relative or absolute `검색 CLI 경로` | Semantic search starts the CLI | The script path is the vault default, vault-relative or as given | REQ-0001-FR-0004 |
| AC-005 | A version tag equal to `manifest.json`'s version is pushed | The release workflow runs | A GitHub Release holds the three files, and BRAT can install from the repository | REQ-0001-FR-0005 |
| AC-006 | A vault with changed or removed notes | The user starts the index update | A preview changes nothing, and only the confirmed update or prune runs | REQ-0001-FR-0006 |
| AC-007 | A Wiki address and token are saved | The user changes `검색 방식` to the Wiki | The panel and the search show the Wiki's notes; before the change nothing is sent to the Wiki | REQ-0001-FR-0007 |

The Product Manager judges each condition against the bootstrap output and the registered profile validation; a passing check is not approval.

##### Quality Requirements

| Requirement ID | Attribute | Measure | Unit | Environment | Criterion |
| --- | --- | --- | --- | --- | --- |
| REQ-0001-NFR-0001 | Security | Security review | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | The plugin uses the read-only Qdrant key only and never reads, stores or passes on a write or admin key; for a confirmed index update it gives the search CLI's Node process the path of the user's env file, from which that process loads its own key; Qdrant URL and credentials live only in Obsidian SecretStorage or the user environment; the Wiki address and its read-only token live only in SecretStorage; no secret in the repository; vulnerabilities are reported through GitHub private vulnerability reporting. |
| REQ-0001-NFR-0002 | Data | Data review | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | Reads note paths, titles, headings and text excerpts from an external Qdrant collection or the chosen Wiki; sends the Wiki paths, search text and exclusions but no note text, and nothing about the personal bundle's notes; stores no note data; data.json holds no secret. |
| REQ-0001-NFR-0003 | Operations | Derived validation | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | observability=Obsidian notices and the developer console; no telemetry.; SLO needed=no |

#### Traceability

##### Sources

No separate intake file was supplied.

- [Requirements Guide](README.md)
- [AD-0001](../02.architecture/01.descriptions/0001-vault-related-notes-architecture.md): current product architecture description and Requirement Disposition owner for Vault Related Notes
- [ADR-0029](../02.architecture/02.decisions/0029-plugin-build-and-delivery.md): the accepted build and delivery decision behind the Stack and Delivery constraints
- [ADR-0030](../02.architecture/02.decisions/0030-confirmed-index-update.md): the accepted decision behind the index update and its key boundary
- [ADR-0031](../02.architecture/02.decisions/0031-wiki-search-source.md): the accepted decision behind the Wiki source
- [Project Initialization Intake Policy](../00.workspace/03.process/0005-project-initialization-intake.md)
- [Template Document Lifecycle](../00.workspace/03.process/0008-template-document-lifecycle.md)
- [Requirement Package Form](../99.templates/02.templates/01.requirements/requirement-package.template.md)

##### Verification Links

| Requirement | Architecture Owners | Success measure |
| --- | --- | --- |
| `REQ-0001-FR-0001` | AD-0001 | Acceptance criterion `AC-001`: reviewed intake is preserved |
| `REQ-0001-FR-0002` | AD-0001, ADR-0029 | Acceptance criterion `AC-003`: related-notes panel (list and graph), semantic search, link copy/insert, exclusion patterns, and SecretStorage tests pass |
| `REQ-0001-FR-0003` | AD-0001 | Acceptance criterion `AC-002`: derived validation passes with registered profiles |
| `REQ-0001-FR-0004` | AD-0001, ADR-0029 | Acceptance criterion `AC-004`: CLI path resolution tests pass |
| `REQ-0001-FR-0005` | AD-0001, ADR-0029 | Acceptance criterion `AC-005`: a tagged release carries `main.js`, `manifest.json`, and `styles.css` for BRAT |
| `REQ-0001-FR-0006` | AD-0001, ADR-0030 | Acceptance criterion `AC-006`: confirmed-only index preview, update, prune, and stop tests pass |
| `REQ-0001-FR-0007` | AD-0001, ADR-0031 | Acceptance criterion `AC-007`: source setting and Wiki source tests pass |
| `REQ-0001-NFR-0001` | AD-0001, ADR-0029, ADR-0030, ADR-0031 | Security review and read-only key / `--env-file` / zero background write checks pass |
| `REQ-0001-NFR-0002` | AD-0001, ADR-0029, ADR-0031 | Data review confirms read-only Qdrant and Wiki consumption and zero secrets or note bodies in `data.json` |
| `REQ-0001-NFR-0003` | AD-0001, ADR-0029 | Derived validation confirms Obsidian notice/console observability, zero telemetry, and desktop-only runtime |
