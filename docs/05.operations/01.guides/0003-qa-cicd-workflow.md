---
title: "QA 및 CI/CD 운영 가이드"
version: "2.0.0"
type: "operation/guide"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
artifact_id: "GDE-0003"
scope: {"subject": "Vault Related Notes", "layer": "operations"}
---
# QA 및 CI/CD 운영 가이드

이 가이드는 `Vault Related Notes`(Obsidian 데스크톱 플러그인, 100% TypeScript / Node 26 ESM)의 로컬 개발·커밋·푸시·PR·주간 스케줄·릴리스 5단계 품질 검증 절차를 정의합니다. Phase 2B 전환으로 모든 검증과 Git 훅은 Python/Bash 없이 순수 Node 26 ESM으로 단일 실행되며 중복 테스트를 차단합니다.

## 5단계 계층 실행 매트릭스

| 단계 | 트리거 | 실행 명령 / 워크플로 | 목적 |
| --- | --- | --- | --- |
| 1. 개발 루프 | 수시 (목표 <5초) | `npm run verify:fast` | 2B-R1 3폴더/2파일 레이아웃 가드(exit `2`), `oxfmt --check`, `oxlint --deny-warnings`, 증분 `tsc --noEmit`, 저소음 단위 테스트 |
| 2. 로컬 커밋 | `.githooks/pre-commit`, `commit-msg` | 레이아웃 가드 + `secret:scan --staged` + `npm run lint` + `validate:workspace` + Conventional Commits | 시크릿·금지 레거시·스타일·문서 링크·커밋 메시지 즉시 차단 |
| 3. 로컬 푸시 | `.githooks/pre-push` | 보호 브랜치(`main`/`dev`) 직접 푸시 차단 + `npm run verify:fast` | 보호 브랜치 사고 예방 및 빠른 회귀 검증 |
| 4. 원격 PR | `ci-global.yml`, `ci-security.yml`, `pr-lint.yml`, `labeler.yml` | `verify:fast --strict-clean` → `validate:workspace` → `docs:upkeep` → `evaluator-gate.mjs` → `test:contract` → `test:coverage` + 바닥값 → `check-diff-coverage.mjs` → Gitleaks + `secret:scan` + `audit:high` | 중복 실행 없는 원샷 전체 검증, `anti_tamper` 확인, R1 고위험 의존성 감사 |
| 5. 주간·릴리스 | `ci-security.yml`(Cron), `codification-weekly.yml`, `plugin-release.yml` | 주간 CodeQL(`actions`, `javascript-typescript`), 주간 `harness:codify`, SemVer 태그(`environment: release`) BRAT 번들 게시 | 장기 취약점 탐지, 반복 요청 코드화 및 보호 환경 릴리스 |

## 커버리지 바닥값 및 계약 기준

- **로컬·CI 단일 바닥값** (`package.json` `coverageFloors` + `.github/scripts/check-coverage-local.mjs`):
  - `main.js` >= `95%`
  - `src/wiki.ts` >= `90%` (현행 `100%`)
  - 잔여 `src/`(`src/core.ts`) >= `90%`
- **PR Diff 커버리지**: `.github/scripts/check-diff-coverage.mjs` (`>= 90%`, `src/` 실행 라인 변경 0건 시 `NOT_APPLICABLE`).
- **계약 및 골든 평가** (`npm run test:contract`): 매니페스트·버전 동기화, 0 런타임 의존성, `main.js <= 150 KiB`, `.oxlintrc.json` 4종 음성 대조(`node/no-process-env`, `child_process`, `obsidian` 단방향), 샘플 볼트 비파괴·`**/R-Personal-Briefing` 강제·본문 비전송·`SecretStorage` 격리, `src/wiki.ts` URL/토큰 마스킹 경계, 그래프/캐시 성능 가드레일, `.agents/local/evaluations/` 20개 골든 평가 무결성.

## Git 훅 설치 및 로컬 원샷 검증

1. 최초 클론 또는 전환 후 1회 실행: `npm run hooks:install` (`git config core.hooksPath .githooks`).
2. PR 제출 전 로컬 최종 확인: `npm run verify:fast -- --strict-clean && npm run test:contract && npm run check && npm run docs:upkeep && npm run audit:high`.

## 관련 문서

- [CI/CD 워크플로 정책](../../00.workspace/03.process/0001-ci-cd-workflow.md)
- [품질 기준](../../00.workspace/04.quality/0005-quality-standards.md)
- [Application Test Surface](../../../tests/application/README.md)
- [GitHub Repository Surface](../../../.github/repository-surface.md)
