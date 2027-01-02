---
title: "Application Test Surface"
version: "1.8.4"
type: "common/readme"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Application Test Surface

## 내용 계약

### 본문과 규칙

#### Surface Responsibility

##### Purpose and Readers

이 디렉터리는 Vault Related Notes Obsidian 데스크톱 플러그인의 애플리케이션 및 Node 자동화
테스트(`npm run verify:fast`, `npm run test:unit`, `npm run test:contract`, `npm run test:integration`,
`npm test`, `npm run test:coverage`, `npm run test:coverage:diff`, `npm run check`)와
고정된 합성 픽스처(fixture)를 보유합니다. 로컬에서는 `pre-commit`이 `oxfmt --check`와 `oxlint`(`plugin-lint`)를,
`pre-push`가 `tsc --noEmit` + 순수 단위 테스트(`test:unit`)를 실행하며, CI에서는 `pre-commit` 잡의
`verify-application`이 정적 검사(`npm run lint`, `npm run typecheck`)를, `test-coverage` 잡이
`npm run test:coverage`와 커버리지 기준 검사를 단 한 번 실행해 중복 테스트를 방지합니다.
기준은 세 가지입니다. `src/core.ts`는 90%이고, `src/wiki.ts`(90%)와 Obsidian 스텁·가짜 DOM에서
빌드된 번들 `main.js`(95%)는 `package.json`의 `coverageFloors`가 바닥값을 정하며, 로컬 `npm run check`도
`.github/scripts/check-coverage-local.mjs`로 같은 기준을 강제합니다. 번들에는 `core.ts`와 `wiki.ts`
코드도 들어 있으므로 `main.js` 수치는 `main.ts`만의 값이 아닙니다. 테스트를 추가해 수치가 오르면
바닥값도 함께 올립니다.

###### Audience

애플리케이션 동작을 추가하는 파생 프로젝트 관리자, 그리고 어떤 테스트가 재사용 가능한
템플릿을 검증하는지 파생 애플리케이션을 검증하는지 판단하는 에이전트.

##### Inputs and Outputs

플러그인의 단위(unit) 테스트와 통합(integration) 테스트가 여기에 속합니다.

저장소가 소유하는 템플릿 계약 테스트는 형제 트리인 `tests/template_contract/`에
속합니다. 프로덕션 코드는 두 테스트 트리 중 어느 쪽도 임포트해서는 안 되며, 템플릿 계약
테스트는 애플리케이션 테스트를 임포트해서는 안 됩니다.

#### Contents

##### Current Items

이 디렉터리는 아래 Documents에 나열된 직접 하위 경로로 구성됩니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [core.unit.test.mjs](./core.unit.test.mjs) | 빌드 없이 `src/core.ts`를 직접 로드해 HTTPS 주소 검사, 제외 규칙, 볼트 경로 검사(`isVaultMarkdownPath`), 필터·정렬, `manifest.json`↔`package.json` 버전 동기화, 레이아웃, 캐시 최신성을 검증하는 순수 단위 테스트(`npm run test:unit`) |
| [triage-pr-review.unit.test.mjs](./triage-pr-review.unit.test.mjs) | 빌드 없이 `.github/scripts/triage-pr-review.mjs`를 직접 로드해 PR 크기 분류(lockfile 제외), 고위험 표면·이름 변경 감지, Job Summary 렌더링 및 `labeler.yml` trusted-base 체크아웃 경계를 검증하는 순수 단위 테스트(`npm run test:unit`) |
| [check-diff-coverage.unit.test.mjs](./check-diff-coverage.unit.test.mjs) | 빌드 없이 `.github/scripts/check-diff-coverage.mjs`를 직접 로드해 unified diff 변경 줄 파싱, LCOV `DA:` 매칭, PR 변경 라인 커버리지 판정과 비적용(0줄) 처리를 검증하는 순수 단위 테스트(`npm run test:unit`) |
| [guarded-merge-check.unit.test.mjs](./guarded-merge-check.unit.test.mjs) | 빌드 없이 `.github/scripts/guarded-merge-check.mjs`를 직접 로드해 3분류 고자율/보안/삭제 매트릭스(`auto-allow`·`require-approval`·`hard-deny`)와 4대 자율 병합 게이트를 검증하는 순수 단위 테스트(`npm run test:unit`) |
| [request-codification-review.unit.test.mjs](./request-codification-review.unit.test.mjs) | 빌드 없이 `.github/scripts/request-codification-review.mjs`를 직접 로드해 주기적(`weekly`) 요청→0토큰 가드·기존 스킬 병합·규칙 전환 및 30일 미사용 규칙 탐지를 검증하는 순수 단위 테스트(`npm run test:unit`) |
| [plugin-contract.test.mjs](./plugin-contract.test.mjs) | 매니페스트·버전·런타임 무의존성·번들 크기·`.oxlintrc.json` `node/no-process-env` 음성 대조, 3폴더/2파일 레거시 AI 레이아웃 가드 종료 코드 `2` 검증, 샘플 볼트 비파괴·`**/R-Personal-Briefing`·본문 비전송·`SecretStorage` 격리, `src/wiki.ts` URL/토큰 경계·속성 검사, 그래프/캐시 성능 가드레일 및 20개 골든 평가 데이터셋 무결성을 검증하는 계약 테스트(`npm run test:contract`) |
| [plugin.integration.test.mjs](./plugin.integration.test.mjs) | 빌드된 `main.js`와 Obsidian 스텁 환경에서 번들 로딩, `onload`와 옛 설정·비밀값 정리, 설정 탭, `fileState`, `SearchModal`, `RelatedView` 동작을 검증하는 격리 통합 테스트(`npm run test:integration`) |
| [plugin.view.integration.test.mjs](./plugin.view.integration.test.mjs) | 같은 번들의 목록·그래프 화면, 노드 끌기·확대·이동, 명령, 메뉴, 링크 복사, 검색 창, 설정 저장, 종료 처리를 가짜 DOM에서 검증하는 통합 테스트(`npm run test:integration`). 실제 화면 배치는 검증하지 않습니다 |
| [wiki.unit.test.mjs](./wiki.unit.test.mjs) | 빌드 없이 `src/wiki.ts`를 직접 로드해 Wiki API의 요청, 제외 규칙, 검색(`wiki.search`), 상태별 안내, 오류와 제한 시간을 가짜 응답으로 검증하는 단위 테스트(`npm run test:unit`) |
| [plugin.wiki.integration.test.mjs](./plugin.wiki.integration.test.mjs) | 빌드된 `main.js`에서 패널, 검색 창, 설정과 Wiki 요청 횟수를 가짜 응답으로 검증하는 통합 테스트 |
| [plugin-harness.mjs](./plugin-harness.mjs) | 통합 테스트 공용 번들 로더, Obsidian 스텁, 가짜 DOM과 가짜 Wiki 응답 |
| [fixtures](./fixtures/) | 고정된 blog-data 제외 규칙 합성 픽스처 |

##### Classification

이 트리는 파생 애플리케이션 스택의 테스트만 소유하며, 저장소 계약 테스트는 `tests/template_contract/`가 정본입니다.

#### Workflow

##### Create and Review

플러그인 동작을 바꾸면 여기에 테스트를 추가하고 `npm test`로 실행합니다. 저장소 계약 테스트는 `tests/template_contract/`
아래에 유지하고, 인계(handoff) 전에 `bash scripts/ws.sh validate`를 실행합니다.

###### Authority Boundary

[Quality Standards](../../docs/00.workspace/04.quality/0005-quality-standards.md)가
필요한 테스트 유형, 커버리지 기대치, 통과 의미론을 소유합니다.
[Project Initialization Intake](../../docs/00.workspace/03.process/0005-project-initialization-intake.md)가
파생 스택이 언제 이 요건들을 활성화하는지를 소유합니다. 이 색인은 프레임워크를
선택하지도, 애플리케이션 동작을 선언하지도 않습니다.

##### Change and Retirement

플러그인 소스(`src/`), `.github/scripts/`, 또는 소비 계약이 바뀌면 `core.unit.test.mjs`,
`triage-pr-review.unit.test.mjs`, `check-diff-coverage.unit.test.mjs`, `guarded-merge-check.unit.test.mjs`, `request-codification-review.unit.test.mjs`, `plugin-contract.test.mjs`, `plugin.integration.test.mjs`, `plugin.view.integration.test.mjs`, `wiki.unit.test.mjs`, `plugin.wiki.integration.test.mjs`, `fixtures/`를 함께 갱신하고
개발 중에는 5초 미만 고속 루프 `npm run verify:fast`와 `npm run test:contract` / `npm run test:integration`을, PR 전에는 중복 없는 단일 원샷
`npm run check`(`lint` + `typecheck` + `test:coverage` + `check-coverage-local.mjs`) 및 `npm run test:coverage:diff`로 검증합니다.

#### Related Documents

##### Upstream and Downstream

상위 색인은 [Project Test Surface](../README.md)이며, 실행과 빌드 설정은 루트
[Vault Related Notes README](../../README.md)가 안내합니다.

##### Policy and Templates

- [Project Test Surface](../README.md)
- [Quality Standards](../../docs/00.workspace/04.quality/0005-quality-standards.md)
- [Project Initialization Intake](../../docs/00.workspace/03.process/0005-project-initialization-intake.md)
- [Scripts and Utilities](../../scripts/README.md)
