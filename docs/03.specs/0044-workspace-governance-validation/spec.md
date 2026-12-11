---
title: "Workspace Governance and Cross-Platform Validation"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-10"
layer: "specs"
artifact_id: "SPEC-0044"
initial_authorization: "SPEC-0044-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Workspace Governance and Cross-Platform Validation

## 문서 개요

### 목적과 독자

Define the workspace governance and validation correction for maintainers and agents.

### 책임과 적용 범위

This Spec owns the outcomes; the Plan owns execution and the Task owns evidence.

## 내용 계약

### 입력과 전제

REQ-0001, ADR-0029, current workspace identity and the project owner's request
to correct governance, validation, Windows and Linux support and delivery.

### 본문과 규칙

#### Overview

##### Goal

Align agent instructions and verification with the actual Obsidian plugin,
provide reliable Windows and Linux validation, and integrate verified changes.

###### Owning Requirements

REQ-0001-FR-0003, REQ-0001-FR-0005 and ADR-0029.

##### Consumers

Plugin maintainers, workspace agents, local validators and release workflows.

#### Scope

##### In Scope

Agent and workspace governance, QA and CI, current validation profiles,
Windows tool installation and Linux-only execution boundaries, locks and
process handling, related tests, and the requested Git delivery.

##### Out of Scope

Publishing a plugin release, accessing credentials or modifying user-owned work.

#### Behavior Contract

##### Inputs and Outputs

Current workspace identity and owned changes determine applicable checks.
Windows and Linux local validation report actual results; a Windows toolset is
workspace-owned. Linux isolation retains its existing restrictions. A Windows
isolation boundary that cannot be verified reports unavailable and fails closed.

##### Failure Behavior

Missing tools, failed checks, unsafe ownership, unverified isolation and missing
hosted evidence remain explicit blockers. Preserve existing user changes and
the prior toolset on failure; never represent a skipped check as passing.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0044-CHK-0001 | Governance and delivery match the plugin | current policies and workflows | local and hosted | governance change | SPEC-0044-VER-0001 |
| SPEC-0044-CHK-0002 | Validation and tool ownership work on supported platforms | synthetic fixtures and workspace tools | local | validator change | SPEC-0044-VER-0002 |
| SPEC-0044-CHK-0003 | Integration preserves unrelated work | candidate and hosted checks | Git and GitHub | delivery | SPEC-0044-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Agent governance and release CI match the current plugin and have reviewed checks | REQ-0001-FR-0003 |
| AC-0002 | Windows and Linux validation, tool management and platform failure handling have actual evidence | REQ-0001-FR-0003 |
| AC-0003 | Approved changes are integrated through a checked PR and unrelated work is preserved | REQ-0001-FR-0005 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0044-VER-0001 | AC-0001 | Policy review, workflow tests and exact-candidate checks | contract-test | Task |
| SPEC-0044-VER-0002 | AC-0002 | Windows and Linux regression and applicable full validation | behavior-test | Task |
| SPEC-0044-VER-0003 | AC-0003 | PR checks, merge and branch observations | manual-review | Task |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0003 | ADR-0029 | AC-0001 | SPEC-0044-VER-0001 |
| REQ-0001-FR-0003 | ADR-0029 | AC-0002 | SPEC-0044-VER-0002 |
| REQ-0001-FR-0005 | ADR-0029 | AC-0003 | SPEC-0044-VER-0003 |

## 적용과 확인

### 적용 방법

Execute the Plan within the Task's named ownership and authorization.

### 확인 기준

The Task records actual observations, review and open acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | Product and workspace requirements |

### 외부 근거

The project owner's current request and approved implementation plan.
