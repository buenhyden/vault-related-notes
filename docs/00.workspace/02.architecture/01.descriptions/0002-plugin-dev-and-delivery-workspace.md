---
title: "플러그인 개발 및 배포 워크스페이스 아키텍처"
version: "2.0.0"
type: "workspace/architecture"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "WS-AD-0002"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 플러그인 개발 및 배포 워크스페이스 아키텍처 (`WS-AD-0002`)

## 1. 단일 툴체인 개발·검증 흐름

본 저장소는 `Node 26.15.1`(ESM) + `TypeScript 7.1.2` + `esbuild 0.28.2` + `Oxfmt` + `Oxlint` + `node:test`만으로 전체 빌드·린트·타입체크·테스트·커버리지·릴리스를 완결합니다.

1. **로컬 고속 개발**: `npm run verify:fast` (2B-R1 레이아웃 + `oxfmt` + `oxlint` + 증분 `tsc` + 단위 테스트, 5초 미만).
2. **네이티브 Git 훅 (`.githooks/`)**: `npm run hooks:install`로 활성화하며 `pre-commit`(레이아웃·시크릿·린트·워크스페이스 검증), `commit-msg`(Conventional Commits), `pre-push`(보호 브랜치 차단 + `verify:fast`)를 순수 Node 26으로 실행합니다.
3. **CI 및 릴리스 파이프라인**: PR마다 `ci-global.yml`과 `ci-security.yml`이 중복 없이 1회 검증하며, `main` 위 SemVer 태그(`X.Y.Z`, `v` 접두사 없음) 푸시 시 보호된 `environment: release`에서 `plugin-release.yml`이 BRAT 호환 3대 자산(`main.js`, `manifest.json`, `styles.css`)을 검증·게시합니다.

## 2. 다이어그램 참조

- 배포 파이프라인: [plugin-delivery-pipeline.svg](../03.diagrams/plugin-delivery-pipeline.svg)
- 런타임 수명주기: [plugin-runtime-lifecycle.svg](../03.diagrams/plugin-runtime-lifecycle.svg)
- 데이터 파이프라인: [plugin-data-pipeline.svg](../03.diagrams/plugin-data-pipeline.svg)

## 관련 문서

- [플러그인 구조](./0003-plugin-structure.md)
- [CI/CD 워크플로 정책](../../03.process/0001-ci-cd-workflow.md)
- [QA 및 CI/CD 운영 가이드](../../../05.operations/01.guides/0003-qa-cicd-workflow.md)
