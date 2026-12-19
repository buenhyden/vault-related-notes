---
title: "Application Test Surface"
version: "1.4.1"
type: "common/readme"
status: "active"
owner: "QA Inspector"
updated: "2026-12-19"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Application Test Surface

## 문서 개요

### 목적과 독자

문서: Application Test Surface. 목적과 독자: [Audience](#audience).

### 책임과 적용 범위

소유자: QA Inspector. 대상: Vault Related Notes. 책임 계층: `workspace`.

## 내용 계약

### 입력과 전제

입력과 전제: [Inputs and Outputs](#inputs-and-outputs).

### 본문과 규칙

#### Surface Responsibility

##### Purpose and Readers

이 디렉터리는 Vault Related Notes Obsidian 데스크톱 플러그인의 애플리케이션 및 Node 자동화
테스트(`npm run test:unit`, `npm run test:integration`, `npm test`, `npm run test:coverage`, `npm run check`)와
고정된 합성 픽스처(fixture)를 보유합니다. 로컬에서는 `pre-commit`이 `oxlint`(`plugin-lint`)를,
`pre-push`가 `tsc --noEmit` + 순수 단위 테스트(`test:unit`, 27건)를 실행하며, CI에서는 `pre-commit` 잡의
`verify-application`이 정적 검사(`npm run lint`, `npm run typecheck`)를, `test-coverage` 잡이
`npm run test:coverage`와 `src/core.ts` 90% 커버리지 기준 검사를 단 한 번 실행해 중복 테스트를
방지합니다. (`src/main.ts`는 Obsidian 외부 모듈 스텁 환경에서 빌드된 `main.js` 번들 통합 테스트로
검증하며 V8 라인 커버리지는 `src/core.ts` 기준으로 집계합니다.)

###### Audience
애플리케이션 동작을 추가하는 파생 프로젝트 관리자, 그리고 어떤 테스트가 재사용 가능한
템플릿을 검증하는지 파생 애플리케이션을 검증하는지 판단하는 에이전트.

##### Inputs and Outputs

단위(unit), 통합(integration), 컴포넌트(component), 엔드투엔드(end-to-end) 등 스택별
테스트는 프로젝트 인테이크(intake)가 런타임과 테스트 프레임워크를 선택한 뒤 여기에
속합니다.

저장소가 소유하는 템플릿 계약 테스트는 형제 트리인 `tests/template_contract/`에
속합니다. 프로덕션 코드는 두 테스트 트리 중 어느 쪽도 임포트해서는 안 되며, 템플릿 계약
테스트는 애플리케이션 테스트를 임포트해서는 안 됩니다.

#### Contents

##### Current Items

이 디렉터리는 아래 Documents에 나열된 직접 하위 경로로 구성됩니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [core.unit.test.mjs](./core.unit.test.mjs) | 빌드 없이 `src/core.ts`를 직접 로드해 Qdrant 읽기 전용 클라이언트, 임베딩 계약, 제외 규칙, 경로/검색 계약 검증(`isVaultMarkdownPath`, `isSearchRow`), HTTP 404/SHA 누락 필터링, `manifest.json`↔`package.json` 버전 동기화, 레이아웃, 캐시 최신성, CLI 환경 격리를 검증하는 순수 단위 테스트(23건, `npm run test:unit`) |
| [triage-pr-review.unit.test.mjs](./triage-pr-review.unit.test.mjs) | 빌드 없이 `.github/scripts/triage-pr-review.mjs`를 직접 로드해 PR 크기 분류(lockfile 제외), 고위험 표면·이름 변경 감지, Job Summary 렌더링 및 `labeler.yml` trusted-base 체크아웃 경계를 검증하는 순수 단위 테스트(4건, `npm run test:unit`) |
| [plugin.integration.test.mjs](./plugin.integration.test.mjs) | 빌드된 `main.js`와 Obsidian 스텁 환경에서 번들 로딩, `onload`/시크릿 마이그레이션, `runCli`, `isCurrent`, `SearchModal`, `RelatedView` 동작을 검증하는 격리 통합 테스트(7건, `npm run test:integration`) |
| [helpers.mjs](./helpers.mjs) | 단위·통합 테스트 공용 Qdrant 스텁 및 픽스처 헬퍼 |
| [fixtures](./fixtures/) | 고정된 blog-data CLI 제외·소비 계약 합성 픽스처 |

##### Classification

이 트리는 파생 애플리케이션 스택의 테스트만 소유하며, 저장소 계약 테스트는 `tests/template_contract/`가 정본입니다.

#### Workflow

##### Create and Review

이 테스트들을 실행 가능하게 만드는 스택 매니페스트와 프로젝트 인테이크가 갖추어진
뒤에만 여기에 테스트를 추가합니다. 저장소 계약 테스트는 `tests/template_contract/`
아래에 유지하고, 인계(handoff) 전에 `bash scripts/ws.sh validate`를 실행합니다.

###### Authority Boundary

[Quality Standards](../../docs/00.workspace/04.quality/0005-quality-standards.md)가
필요한 테스트 유형, 커버리지 기대치, 통과 의미론을 소유합니다.
[Project Initialization Intake](../../docs/00.workspace/03.process/0005-project-initialization-intake.md)가
파생 스택이 언제 이 요건들을 활성화하는지를 소유합니다. 이 색인은 프레임워크를
선택하지도, 애플리케이션 동작을 선언하지도 않습니다.

##### Change and Retirement

플러그인 소스(`src/`), `.github/scripts/`, 또는 소비 계약이 바뀌면 `core.unit.test.mjs`,
`triage-pr-review.unit.test.mjs`, `plugin.integration.test.mjs`, `fixtures/`를 함께 갱신하고
개발 중에는 `npm run test:unit` / `npm run test:integration`을, PR 전에는 중복 없는 단일 원샷
`npm run check`(`lint` + `typecheck` + `test:coverage`)로 검증합니다.

#### Related Documents

##### Upstream and Downstream

상위 색인은 [Project Test Surface](../README.md)이며, 실행과 빌드 설정은 루트
[Vault Related Notes README](../../README.md)가 안내합니다.

##### Policy and Templates

- [Project Test Surface](../README.md)
- [Quality Standards](../../docs/00.workspace/04.quality/0005-quality-standards.md)
- [Project Initialization Intake](../../docs/00.workspace/03.process/0005-project-initialization-intake.md)
- [Scripts and Utilities](../../scripts/README.md)

## 적용과 확인

### 적용 방법

적용 방법: [Workflow](#workflow).

### 확인 기준

내용: [본문과 규칙](#본문과-규칙).

## 관계와 출처

### 관련 문서

관련 문서: [Related Documents](#related-documents).

### 외부 근거

내용: [본문과 규칙](#본문과-규칙).
