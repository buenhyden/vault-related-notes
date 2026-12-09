---
title: "Project Initialization Intake"
version: "1.0.0"
type: "sdlc/requirement"
status: "draft"
owner: "Product Manager"
updated: "2026-12-09"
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

This draft Requirement Package records the reviewed initialization inputs for Vault Related Notes. It authorizes no downstream decision until review.

Product purpose: Show notes related to the open Obsidian note from the vault's Qdrant index, read-only, and run semantic search through the vault's search CLI; behaviour equals blog-data vault-related-notes 0.4.0, now maintained in its own repository and installed through BRAT.

##### Problem and Outcome

Problem: Obsidian desktop plugin that shows notes related to the open note from a read-only Qdrant index and runs semantic search through the vault's search CLI.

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
| Assumption | All bootstrap inputs remain draft until the owning review approves them. | Product Manager |
| Non-goal | Treating bootstrap inputs as approved architecture, implementation, rollout, or operations decisions. | Product Manager |

#### Requirements

##### Functional Requirements

| Requirement ID | Statement | Rationale | Acceptance | Priority |
| --- | --- | --- | --- | --- |
| REQ-0001-FR-0001 | Preserve reviewed intake before downstream authoring. | Bootstrap inputs | AC-001 | must |
| REQ-0001-FR-0002 | Deliver the scoped capabilities: Related-notes panel (list and graph) built from the open note's stored chunks; semantic search modal through the search CLI query; copy related links; exclusion patterns; settings with SecretStorage for the Basic credential and read-only key; configurable search CLI path. | Product review | none | must |
| REQ-0001-FR-0003 | Use registered profiles for every downstream governed record. | Document registry | AC-002 | must |

No concrete interface is declared in this intake. A functional or quality requirement owns each interface need and connects its contract through interface_refs; no separate IF requirement identity is issued. Concrete OpenAPI, GraphQL or Proto artifacts belong to the implementing Spec Package.

| ID | Given | When | Then | Requirement |
| --- | --- | --- | --- | --- |
| AC-001 | Reviewed initialization inputs | Bootstrap completes | This draft Requirement Package exists at the registered Stage 01 path | REQ-0001-FR-0001 |
| AC-002 | A downstream record is needed | Its governed transition is reached | The matching registered profile and trace links are used | REQ-0001-FR-0003 |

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
- [Project Initialization Intake Policy](../00.workspace/03.process/project-initialization-intake.md)
- [Template Document Lifecycle](../00.workspace/03.process/template-document-lifecycle.md)
- [Requirement Package Form](../99.templates/02.templates/01.requirements/requirement-package.template.md)

##### Verification Links

| Requirement | Covered by | Success measure |
| --- | --- | --- |
| `REQ-0001-FR-0001` | Acceptance criterion `AC-001` | Reviewed intake is preserved |
| `REQ-0001-FR-0003` | Acceptance criterion `AC-002` | Derived validation passes with registered profiles |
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
