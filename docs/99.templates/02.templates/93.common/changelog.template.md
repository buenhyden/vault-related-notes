---
title: "Changelog Template Definition"
version: "1.0.1"
kind: "native-asset"
owner: "Docs Governance"
updated: "2026-12-23"
scope: {"subject": "Vault Related Notes template definitions", "layer": "template"}
lifecycle: "active"
---
# Changelog Template Definition

## 문서 개요

### 책임과 적용 범위

<!-- 작성 규칙: Owns the release history on the main release surface; the versioned release script writes each entry, and release decisions stay with the release workflow. 다른 문서의 승인·인수 책임을 복제하지 않습니다. -->

## 내용 계약

### 본문과 규칙

<!-- 작성 규칙: 원래 형식과 실제 소비자; 필수 native 필드·기능; 공통 계약과의 대응; 생성·파싱·실행 확인의 의미를 아래 역할 payload에서만 작성합니다. 적용되지 않는 payload는 조건과 이유에 따라 제외합니다. -->

<!-- native-payload:start -->
```markdown
# Changelog

## [v__VERSION__] - __DATE__
<!-- release-source: __SOURCE_OID__; previous-tag: __PREVIOUS_TAG__ -->

__RELEASE_NOTES__
```
<!-- native-payload:end -->
