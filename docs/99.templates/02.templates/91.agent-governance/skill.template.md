---
title: "Skill Template Definition"
version: "1.0.1"
kind: "skill"
owner: "Docs Governance"
updated: "2026-12-23"
scope: {"subject": "Vault Related Notes template definitions", "layer": "template"}
lifecycle: "active"
---
# Skill Template Definition

## 문서 개요

### 책임과 적용 범위

<!-- 작성 규칙: Owns the procedure; roles, policies and approvals stay with their Stage 00 owners. 다른 문서의 승인·인수 책임을 복제하지 않습니다. -->

## 내용 계약

### 본문과 규칙

<!-- 작성 규칙: 사용 목적과 진입 조건; 필요 입력·도구·권한; 절차와 선택 조건; 결과·실패·정리의 의미를 아래 역할 payload에서만 작성합니다. 적용되지 않는 payload는 조건과 이유에 따라 제외합니다. -->

<!-- native-payload:start -->
```markdown
---
name: "{{SKILL_NAME}}"
description: "{{SKILL_DESCRIPTION}}"
metadata:
  title: "{{TITLE}}"
  version: "0.1.0"
  type: "governance/skill"
  status: "draft"
  owner: "{{OWNER}}"
  updated: "{{UPDATED}}"
---

# {{TITLE}}

<!-- Author prompt: Select one skill target, replace the title placeholder, and remove every authoring comment. -->

## Trigger

<!-- Author prompt: When this Skill applies and when it does not. -->

### When to Use

<!-- Author prompt: The purpose and triggers that make this Skill the smallest suitable workflow. If nothing applies, state why and what would change that; never write a bare N/A. -->

### When Not to Use

<!-- Author prompt: Where it does not apply, and the standing rules or other owners that apply instead. If nothing applies, state why and what would change that; never write a bare N/A. -->

## Procedure

<!-- Author prompt: The reusable execution order. -->

### Steps

<!-- Author prompt: Deterministic steps, each with its input check, action and expected result, and explicit user-action and external-action boundaries. After the steps, put the required inputs, their versions and the approvals, tools and repository state needed under an `#### Inputs` heading, then the governing rules, controls, roles and runtime adapters as links under a `#### Related Documents` heading. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Failure Handling

<!-- Author prompt: Stop conditions, rollback, recovery, escalation and resumable evidence. If nothing applies, state why and what would change that; never write a bare N/A. -->

## Outputs

<!-- Author prompt: What a run produces and where it goes. -->

### Artifacts

<!-- Author prompt: The artifacts produced, their consumers and how long they are kept. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Handoff

<!-- Author prompt: When a run is complete and how its result, residual work and evidence hand off to the owning Task or the next owner. If nothing applies, state why and what would change that; never write a bare N/A. -->

## Verification

<!-- Author prompt: How the result of a run is verified. -->

### Checks

<!-- Author prompt: Focused and final checks with their normal, violation and regression pass conditions. If nothing applies, state why and what would change that; never write a bare N/A. -->

### Limits

<!-- Author prompt: What the checks do not establish, what stays for the reader to judge and what remains unverified. If nothing applies, state why and what would change that; never write a bare N/A. -->
```
<!-- native-payload:end -->
