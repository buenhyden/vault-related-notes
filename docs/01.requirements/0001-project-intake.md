---
title: "Project Initialization Intake"
version: "1.3.0"
type: "sdlc/requirement"
status: "approved"
owner: "Product Manager"
updated: "2026-12-22"
layer: "requirements"
artifact_id: "REQ-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Project Initialization Intake

## 문서 개요

### 목적과 독자

Document: Project Initialization Intake. Content: [본문과 규칙](#본문과-규칙).

### 책임과 적용 범위

Owner: Product Manager. Subject: Vault Related Notes. Responsibility layer: `product`.

## 내용 계약

### 입력과 전제

Inputs and assumptions: [Scope](#scope).

### 본문과 규칙

#### Overview

This Requirement Package records the reviewed initialization inputs for Vault Related Notes. The project owner approved it on 2026-12-09 by directing the Requirement, Spec and implementation sequence for the plugin migration. On 2026-12-22 the project owner directed that the plugin source get an owning role; the path rows under Constraints and Exclusions record it.

Product purpose: Show notes related to the open Obsidian note from the vault's Qdrant index, read-only, and run semantic search through the vault's search CLI; behaviour equals blog-data vault-related-notes 0.4.0, now maintained in its own repository and installed through BRAT.

##### Problem and Outcome

Problem: the Obsidian plugin vault-related-notes 0.4.0 lives inside the blog-data repository and is installed by copying files into the vault. It has no release of its own, BRAT cannot install or update it, and the path of the search CLI it runs is fixed.

| Kind | Statement |
| --- | --- |
| Goal | Tests fix the 0.4.0 behaviour; a tag publishes a GitHub Release with main.js, manifest.json and styles.css; BRAT installs and updates the plugin; no write or admin key is read or passed on. |
| Intended capability | Related-notes panel (list and graph) built from the open note's stored chunks; semantic search modal through the search CLI query; copy related links; exclusion patterns; settings with SecretStorage for the Basic credential and read-only key; configurable search CLI path. |

##### Stakeholders

| Stakeholder or persona | Need | Primary use case | Decision boundary |
| --- | --- | --- | --- |
| Target users | The vault operator using Obsidian desktop. | Use the scoped capabilities | Product Manager review |
| Project owner | Confirm scope, stack, security, and downstream transitions | Govern delivery from reviewed requirements | Human approval |

#### Scope

##### In Scope

| Kind | Statement |
| --- | --- |
| In scope | Related-notes panel (list and graph) built from the open note's stored chunks; semantic search modal through the search CLI query; copy related links; exclusion patterns; settings with SecretStorage for the Basic credential and read-only key; configurable search CLI path. |

##### Constraints and Exclusions

| Area | Constraint or assumption | Review owner |
| --- | --- | --- |
| Stack | app=Obsidian desktop plugin, language=TypeScript, framework=Obsidian plugin API, runtime=Obsidian desktop (Electron); Node 26 for build and tests, package manager=npm, database=not selected; reads an external Qdrant collection | System Architect |
| Integration | external services=The configured Qdrant (read-only) and the local search CLI started by the plugin; no other network access. | System Architect |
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

No concrete interface is declared in this intake. A functional or quality requirement owns each interface need and connects its contract through interface_refs; no separate IF requirement identity is issued. Concrete OpenAPI, GraphQL or Proto artifacts belong to the implementing Spec Package.

| ID | Given | When | Then | Requirement |
| --- | --- | --- | --- | --- |
| AC-001 | Reviewed initialization inputs | Bootstrap completes | This draft Requirement Package exists at the registered Stage 01 path | REQ-0001-FR-0001 |
| AC-002 | A downstream record is needed | Its governed transition is reached | The matching registered profile and trace links are used | REQ-0001-FR-0003 |
| AC-003 | The 0.4.0 test cases, ported to the TypeScript source | The plugin tests run | Every 0.4.0 case passes against the new source | REQ-0001-FR-0002 |
| AC-004 | An empty, relative or absolute `검색 CLI 경로` | Semantic search starts the CLI | The script path is the vault default, vault-relative or as given | REQ-0001-FR-0004 |
| AC-005 | A version tag equal to `manifest.json`'s version is pushed | The release workflow runs | A GitHub Release holds the three files, and BRAT can install from the repository | REQ-0001-FR-0005 |

The Product Manager judges each condition against the bootstrap output and the registered profile validation; a passing check is not approval.

##### Quality Requirements

| Requirement ID | Attribute | Measure | Unit | Environment | Criterion |
| --- | --- | --- | --- | --- | --- |
| REQ-0001-NFR-0001 | Security | Security review | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | Read-only Qdrant key only; write and admin keys are never read or passed on; Qdrant URL and credentials live only in Obsidian SecretStorage or the user environment; no secret in the repository; vulnerabilities are reported through GitHub private vulnerability reporting. |
| REQ-0001-NFR-0002 | Data | Data review | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | Reads note paths, titles, headings and text excerpts from an external Qdrant collection; stores no note data; data.json holds no secret. |
| REQ-0001-NFR-0003 | Operations | Derived validation | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | observability=Obsidian notices and the developer console; no telemetry.; SLO needed=no |

#### Traceability

##### Sources

No separate intake file was supplied.

- [Requirements Guide](README.md)
- [ADR-0029](../02.architecture/02.decisions/0029-plugin-build-and-delivery.md): the accepted build and delivery decision behind the Stack and Delivery constraints
- [Project Initialization Intake Policy](../00.workspace/03.process/0005-project-initialization-intake.md)
- [Template Document Lifecycle](../00.workspace/03.process/0008-template-document-lifecycle.md)
- [Requirement Package Form](../99.templates/02.templates/01.requirements/requirement-package.template.md)

##### Verification Links

| Requirement | Covered by | Success measure |
| --- | --- | --- |
| `REQ-0001-FR-0001` | Acceptance criterion `AC-001` | Reviewed intake is preserved |
| `REQ-0001-FR-0003` | Acceptance criterion `AC-002` | Derived validation passes with registered profiles |
| `REQ-0001-FR-0002` | Acceptance criterion `AC-003` | The ported 0.4.0 tests pass |
| `REQ-0001-FR-0004` | Acceptance criterion `AC-004` | The CLI path tests pass |
| `REQ-0001-FR-0005` | Acceptance criterion `AC-005` | A tagged release carries the three files |
| Product outcome | Product review | Tests fix the 0.4.0 behaviour; a tag publishes a GitHub Release with main.js, manifest.json and styles.css; BRAT installs and updates the plugin; no write or admin key is read or passed on. |

## 적용과 확인

### 적용 방법

Content: [본문과 규칙](#본문과-규칙).

### 확인 기준

Content: [본문과 규칙](#본문과-규칙).

## 관계와 출처

### 관련 문서

Content: [본문과 규칙](#본문과-규칙).

### 외부 근거

Recorded sources: [Sources](#sources).
