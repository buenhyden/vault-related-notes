---
title: "Plugin Consumer Contract and Freshness"
version: "0.1.2"
type: "sdlc/spec"
status: "approved"
owner: "System Architect"
updated: "2026-12-10"
layer: "specs"
artifact_id: "SPEC-0043"
initial_authorization: "SPEC-0043-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Plugin Consumer Contract and Freshness

## 문서 개요

### 목적과 독자

Define the remaining compatibility, freshness, installation and adoption work for
the plugin operator, the blog-data CLI owner and the plugin maintainer.

### 책임과 적용 범위

This Spec owns the expected outcomes. Its Plan owns execution, and its Task owns
evidence and blockers. SPEC-0042 retains its historical acceptance.

## 내용 계약

### 입력과 전제

REQ-0001 and ADR-0029 remain applicable. The current request authorizes reversible
source changes, isolated verification and the issuance of SPEC-0043. Live access,
release and deployment remain subject to the stated scope and actual prerequisites.

### 본문과 규칙

#### Overview

##### Goal

Keep the read-only plugin useful while making the CLI consumer contract and the
limits of stale index results explicit and verifiable.

###### Owning Requirements

REQ-0001-FR-0002, REQ-0001-FR-0005, REQ-0001-NFR-0001 and ADR-0029.

##### Consumers

The Obsidian vault operator, blog-data CLI maintainer and plugin maintainer.

#### Scope

##### In Scope

Installation recovery instructions; CLI and Qdrant compatibility; exclusions;
local file changes and cache freshness; read-only regression tests; and evidence
for maintain, extend or retire decisions. Actual deployment is separately gated.

##### Out of Scope

Implementing an indexer or a new search engine, writing Qdrant data from the
plugin, duplicating Wiki ingestion, exposing secrets, and comparing the
candidate and CLI against a live service. This package does not provision a
connection or prepare cases for that comparison.

#### Behavior Contract

##### Inputs and Outputs

The panel reads the configured Qdrant; search runs the configured CLI query.
Only one embedding contract is used in each recommendation. The child receives
no write key. Installation preserves settings and provides a reversible fallback.
Local changes must not make stale or excluded material appear as current evidence.

##### Failure Behavior

Missing or incompatible contracts and unverified stale material are not silently
presented as current. Missing external environments remain open obligations, not
successful observations.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0043-CHK-0001 | Contract and freshness are verified | Synthetic fixtures and built plugin | local test | source change | SPEC-0043-VER-0001 |
| SPEC-0043-CHK-0002 | The published update can be downloaded in Obsidian | GitHub Release and BRAT in an isolated Vault | external and local desktop | completion | SPEC-0043-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Read-only consumer behavior, exclusions and freshness pass regression and compatibility checks | REQ-0001-FR-0002 |
| AC-0002 | The versioned release can be downloaded and installed through BRAT in Obsidian, with recovery evidence recorded | REQ-0001-FR-0005 |
| AC-0003 | The Vault operator records an adoption decision from existing usage and isolated candidate evidence, or records why the decision remains open | REQ-0001-FR-0002 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0043-VER-0001 | AC-0001 | Build and synthetic regression; private CLI consumer test | behavior-test | tests/application; Task |
| SPEC-0043-VER-0002 | AC-0002 | Published asset hashes, BRAT download and installed version in an isolated Vault, and lifecycle evidence | manual-review | Task |
| SPEC-0043-VER-0003 | AC-0003 | Operator decision and its evidence or reason for deferral | manual-review | Task |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0043-VER-0001 |
| REQ-0001-FR-0005 | ADR-0029 | AC-0002 | SPEC-0043-VER-0002 |
| REQ-0001-FR-0002 | ADR-0029 | AC-0003 | SPEC-0043-VER-0003 |

## 적용과 확인

### 적용 방법

The plugin and its consumers, under the Plan's execution scope.

### 확인 기준

The Task records actual checks, operator evidence and outstanding conditions.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | Product requirements |

### 외부 근거

blog-data PR #1383 records the prior migration and CLI consumer dependency.
