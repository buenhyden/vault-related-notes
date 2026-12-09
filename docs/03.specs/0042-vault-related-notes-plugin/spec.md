---
title: "Vault Related Notes Plugin Migration"
version: "0.2.0"
type: "sdlc/spec"
status: "approved"
owner: "System Architect"
updated: "2026-12-09"
layer: "specs"
artifact_id: "SPEC-0042"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Vault Related Notes Plugin Migration

## 문서 개요

### 목적과 독자

This Spec states how the Obsidian plugin vault-related-notes moves from the blog-data repository into this repository, what must stay the same, and how the change is accepted. The project owner and the agents that implement and review the migration read it.

### 책임과 적용 범위

It owns the plugin's observable behaviour, its new search CLI path setting, its build and its release contract. The [Plan](plan.md) owns how the work is done and the [Task](01.tasks/tsk-0001-plugin-migration.md) owns the execution record.

## 내용 계약

### 입력과 전제

The inputs are blog-data at dev `cd5005ab93`: `scripts/obsidian-plugins/vault-related-notes/` (`main.js`, `manifest.json`, `styles.css`, version 0.4.0) and `tests/vault/vault-related-notes-plugin.test.mjs`, together with their earlier history under `.obsidian/plugins/vault-related-notes/`. The plugin runs on Obsidian desktop (Electron) and reads a Qdrant collection that the vault's search CLI builds. Node 26 builds and tests it.

### 본문과 규칙

#### Overview

##### Goal

Keep the plugin's 0.4.0 behaviour while it becomes a TypeScript project with its own history, tests and tagged GitHub Releases that BRAT installs, and let the user choose where the search CLI lives.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002, REQ-0001-FR-0004, REQ-0001-FR-0005 and REQ-0001-NFR-0001. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) constrains the build, the read-only boundary and the delivery route.

##### Consumers

The vault operator, who installs and updates the plugin through BRAT on Obsidian desktop, and the vault's search CLI, which the plugin starts for semantic search.

#### Scope

##### In Scope

- The plugin history from blog-data, merged so that `git log --follow` reaches the 0.4.0 commits.
- TypeScript source under `src/` bundled by esbuild into `main.js`, with the 0.4.0 tests ported to the TypeScript core.
- A `검색 CLI 경로` setting: empty means `scripts/ops/vault-semantic-search.mjs` under the vault, a relative value is read from the vault root and an absolute value is used as given.
- A workflow that publishes `main.js`, `manifest.json` and `styles.css` to a GitHub Release when a version tag is pushed, and a README section on BRAT installation.

Open question, owner the project owner: none.

##### Out of Scope

Indexing (the panel stays read-only), the search CLI and Qdrant themselves, the community plugin directory, mobile support, and removing the plugin from blog-data.

#### Behavior Contract

##### Inputs and Outputs

- The panel, graph, search modal, link copy, exclusion patterns and settings behave as in 0.4.0. Values saved in settings win over the user environment variables `VAULT_SEARCH_QDRANT_URL`, `VAULT_SEARCH_COLLECTION`, `VAULT_SEARCH_QDRANT_BASIC_AUTH` and `VAULT_RELATED_QDRANT_API_KEY`.
- The Basic credential and the read-only key live only in Obsidian SecretStorage or the user environment; `data.json` holds no secret.
- The CLI child receives the read-only key as `VAULT_SEARCH_QDRANT_READ_KEY` and never `VAULT_SEARCH_QDRANT_API_KEY`.
- The new setting `cliPath` defaults to `scripts/ops/vault-semantic-search.mjs`; blank and whitespace mean the default.
- The plugin talks only to the configured Qdrant and to the CLI it starts.
- A tag such as `0.5.0` that equals the version in `manifest.json` and `package.json` produces a GitHub Release with the three files.

##### Failure Behavior

- A missing CLI script fails the search with the resolved path in the message and starts nothing.
- Qdrant errors and login pages fail without echoing a credential, as in 0.4.0.
- A tag that differs from `manifest.json` or `package.json` fails the release workflow before anything is published.
- A failed build or test fails the release workflow before anything is published.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0042-CHK-0001 | The 0.4.0 behaviour holds on the TypeScript core | The ported plugin tests | local Node process | every change to `src/` | SPEC-0042-VER-0001 |
| SPEC-0042-CHK-0002 | The CLI path resolves as specified | Empty, relative and absolute settings | local Node process | every change to `src/` | SPEC-0042-VER-0002 |
| SPEC-0042-CHK-0003 | The bundle loads as an Obsidian plugin | The built `main.js` with a stub `obsidian` module | local Node process | every build | SPEC-0042-VER-0003 |
| SPEC-0042-CHK-0004 | A tag publishes the three files | The release workflow and a pushed tag | GitHub Actions | every release | SPEC-0042-VER-0004 |
| SPEC-0042-CHK-0005 | The plugin history is preserved | The merged Git history | local Git | the migration | SPEC-0042-VER-0005 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Every 0.4.0 test case passes against the TypeScript core, including the read-only key and write-key exclusion cases | REQ-0001-FR-0002 |
| AC-0002 | The `검색 CLI 경로` setting resolves empty, relative and absolute values as specified | REQ-0001-FR-0004 |
| AC-0003 | A version tag publishes `main.js`, `manifest.json` and `styles.css` to a GitHub Release, and the README explains BRAT installation | REQ-0001-FR-0005 |
| AC-0004 | No secret is tracked and the plugin passes only the read-only key to the CLI | REQ-0001-NFR-0001 |
| AC-0005 | `git log --follow` on the plugin source reaches the blog-data commits of 0.1.0 to 0.4.0 | REQ-0001-FR-0002 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0042-VER-0001 | AC-0001 | `npm test` passes | behavior-test | `tests/application/vault-related-notes-plugin.test.mjs` |
| SPEC-0042-VER-0002 | AC-0002 | `npm test` passes the CLI path case | behavior-test | `tests/application/vault-related-notes-plugin.test.mjs` |
| SPEC-0042-VER-0003 | AC-0001 | `npm run build` then `npm test` passes the bundle case | contract-test | `tests/application/vault-related-notes-plugin.test.mjs` |
| SPEC-0042-VER-0004 | AC-0003 | The workflow run and the Release assets | manual-review | `.github/workflows/plugin-release.yml` |
| SPEC-0042-VER-0005 | AC-0005 | `git log --follow src/main.ts` | manual-review | The Task's Results |
| SPEC-0042-VER-0006 | AC-0004 | gitleaks and the write-key test case | contract-test | `.pre-commit-config.yaml`; the plugin tests |

The project owner judges each manual review.

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0042-VER-0001 |
| REQ-0001-FR-0004 | ADR-0029 | AC-0002 | SPEC-0042-VER-0002 |
| REQ-0001-FR-0005 | ADR-0029 | AC-0003 | SPEC-0042-VER-0004 |
| REQ-0001-NFR-0001 | ADR-0029 | AC-0004 | SPEC-0042-VER-0006 |
| REQ-0001-FR-0002 | ADR-0029 | AC-0005 | SPEC-0042-VER-0005 |

## 적용과 확인

### 적용 방법

Implement after the Spec and Plan are approved, in the order of the Plan's Work Units.

### 확인 기준

Record actual commands, failures and checks not run in the Task. The project owner decides acceptance; passing checks do not replace that decision.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | The owning Requirement |

### 외부 근거

BRAT installs a plugin from a GitHub repository's Releases, reading `manifest.json`, `main.js` and `styles.css` from the release that matches the version; this is the delivery route the Requirement chose.
