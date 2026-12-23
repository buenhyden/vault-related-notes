---
title: "Agent Instructions Template Definition"
version: "1.0.1"
kind: "agent-guide"
owner: "Docs Governance"
updated: "2026-12-23"
scope: {"subject": "Vault Related Notes template definitions", "layer": "template"}
lifecycle: "active"
---
# Agent Instructions Template Definition

## 문서 개요

### 책임과 적용 범위

<!-- 작성 규칙: Owns the agent route for its scope; every rule it names stays with its Stage 00 owner. 다른 문서의 승인·인수 책임을 복제하지 않습니다. -->

## 내용 계약

### 본문과 규칙

<!-- 작성 규칙: 공통 실행 규범의 소유자; 현재 workspace 적용 순서; 권한·상충 처리; 실행 도구와 결과의 의미를 아래 역할 payload에서만 작성합니다. 적용되지 않는 payload는 조건과 이유에 따라 제외합니다. -->

<!-- native-payload:start -->
```markdown
# AGENTS.md

> Common agent entrypoint for every provider.

<!-- Author prompt: State in one line what the repository is and the kind of work agents do here. -->
__PROJECT_SUMMARY__

## Scope

<!-- Author prompt: The agent's working boundary here and the sources that govern it. -->

### Allowed Scope

<!-- Author prompt: The directories, write permission and owning role agents work under here, and the work outside this scope with the boundary above it. Put that out-of-scope work under a `#### Non-goals` heading. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Instruction Precedence

<!-- Author prompt: Links, once each, to bootstrap, approval boundaries, the role catalog, the Skill catalog and the Claude and Codex surfaces, and the Registry path as a code span, in order of precedence. If nothing applies, state why and what would change that; never write a bare N/A. -->

## Workflow

<!-- Author prompt: The actual work sequence. -->

### Intake

<!-- Author prompt: The immediate obligations and prohibitions that apply before work starts here, each a short pointer to its owner; restate no policy. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Execution

<!-- Author prompt: How to check inputs, plan and make the smallest change. If nothing applies, state why and what would change that; never write a bare N/A. -->

## Boundaries

<!-- Author prompt: The boundary for risky actions. -->

### Authority

<!-- Author prompt: When to stop: conflict, failure, cancellation, and the recovery route. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Secrets and External Effects

<!-- Author prompt: Secrets, deletion, external writes and the approvals they need, as pointers to their owners. If nothing applies, state why and what would change that; never write a bare N/A. -->

## Verification

<!-- Author prompt: The checks that fit the change and how results are reported. -->

### Checks

<!-- Author prompt: Link postflight for final-input verification and handoff evidence, and name the commands to run by impact. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Reporting

<!-- Author prompt: How work hands off to the owning Task, writer or interface, and how actual results, checks not run and acceptance are recorded apart. Put the handoff route under a `#### Handoff` heading. If nothing applies, state why and what would change that; never write a bare N/A. -->
```
<!-- native-payload:end -->
