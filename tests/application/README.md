---
title: "Application Test Surface"
version: "2.0.0"
type: "common/readme"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Application Test Surface

이 디렉터리는 `Vault Related Notes` Obsidian 데스크톱 플러그인(`src/`)과 100% Node 26 ESM 하네스 스크립트(`.github/scripts/`)의 단위·계약·통합 테스트와 합성 픽스처를 보유합니다. 커버리지 기준은 `main.js >= 95%`, `src/wiki.ts >= 90%`, 잔여 `src >= 90%`(`package.json` `coverageFloors` + `.github/scripts/check-coverage-local.mjs`) 및 PR 변경 라인 `>= 90%`(`check-diff-coverage.mjs`)입니다.

## Test Inventory

| Path | Purpose |
| --- | --- |
| [core.unit.test.mjs](./core.unit.test.mjs) | `src/core.ts` HTTPS 주소, 제외 규칙, 볼트 경로, 필터·정렬, 버전 동기화, 그래프 레이아웃, `RevisionCache` 단위 테스트 |
| [wiki.unit.test.mjs](./wiki.unit.test.mjs) | `src/wiki.ts` Read-only Wiki API v1 요청, `Wiki-Contract`, 제외 규칙, 검색, 상태 안내 및 오류 마스킹 단위 테스트 |
| [triage-pr-review.unit.test.mjs](./triage-pr-review.unit.test.mjs) | `.github/scripts/triage-pr-review.mjs` PR 규모·고위험 표면 분류 단위 테스트 |
| [check-diff-coverage.unit.test.mjs](./check-diff-coverage.unit.test.mjs) | `.github/scripts/check-diff-coverage.mjs` unified diff·LCOV 변경 라인 커버리지 단위 테스트 |
| [guarded-merge-check.unit.test.mjs](./guarded-merge-check.unit.test.mjs) | `.github/scripts/guarded-merge-check.mjs` 3분류 고자율/보안/삭제 매트릭스 및 4대 자율 병합 게이트 단위 테스트 |
| [request-codification-review.unit.test.mjs](./request-codification-review.unit.test.mjs) | `.github/scripts/request-codification-review.mjs` 주간 요청→0토큰 가드·스킬 병합·30일 미사용 규칙 탐지 단위 테스트 |
| [phase2b-harness.unit.test.mjs](./phase2b-harness.unit.test.mjs) | `clean-workspace-tmp.mjs`, `secret-scan.mjs`, `hook-runtime.mjs`(2B-R1/4축 예산/유한 Stop 자가 치유/OTel JSONL), `evaluator-gate.mjs`(`anti_tamper`), `validate-workspace.mjs`(Conventional Commits·8필드 원자 Task) 단위 테스트 |
| [plugin-contract.test.mjs](./plugin-contract.test.mjs) | 매니페스트·버전·0 런타임 의존성·번들 크기·`.oxlintrc.json` 음성 대조·2B-R1 레이아웃 종료 코드 `2`·샘플 볼트 비파괴·`**/R-Personal-Briefing`·본문 비전송·`SecretStorage` 격리·`src/wiki.ts` 경계·성능 가드레일·`.agents/local/evaluations/` 20개 골든 평가 무결성 계약 테스트 |
| [plugin.integration.test.mjs](./plugin.integration.test.mjs) | 빌드된 `main.js` 번들 로딩, `onload`, 레거시 시크릿 정리, `SearchModal`, `RelatedView` 통합 테스트 |
| [plugin.view.integration.test.mjs](./plugin.view.integration.test.mjs) | 목록·그래프 화면, 노드 조작, 명령·메뉴, 설정 저장 통합 테스트 |
| [plugin.wiki.integration.test.mjs](./plugin.wiki.integration.test.mjs) | 패널·검색 창·설정과 Wiki API 호출 횟수 통합 테스트 |
| [plugin-harness.mjs](./plugin-harness.mjs) | 통합 테스트 공용 번들 로더, Obsidian 스텁, 가짜 DOM과 가짜 Wiki 응답 |
| [fixtures](./fixtures/) | 고정된 합성 제외 규칙 픽스처 |

## Workflow & Related Documents

- 개발 중: `npm run verify:fast` (<5초), 계약 검증: `npm run test:contract`, PR 전 원샷 게이트: `npm run check` 및 `npm run test:coverage:diff`.
- 관련 문서: [Project Test Surface](../README.md), [Quality Standards](../../docs/00.workspace/04.quality/0005-quality-standards.md).
