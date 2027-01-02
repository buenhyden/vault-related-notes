---
title: "CI/CD 워크플로 정책"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0002"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# CI/CD 워크플로 정책

## 1. 계층별 실행 및 중복 차단 원칙

모든 CI/CD 파이프라인은 **100% Node 26 ESM**으로 실행되며 동일 커밋에서 빌드·테스트를 중복 실행하지 않습니다.

1. **로컬 고속 루프 (`<5초`)**: `npm run verify:fast` (2B-R1 레이아웃 + `oxfmt` + `oxlint` + 증분 `tsc` + 단위 테스트).
2. **로컬 커밋/푸시 (`.githooks/`)**: `pre-commit`(레이아웃·시크릿·린트·워크스페이스 검증), `commit-msg`(Conventional Commits), `pre-push`(보호 브랜치 직접 푸시 차단 + `verify:fast`).
3. **원격 PR (`ci-global.yml`, `ci-security.yml`, `pr-lint.yml`, `labeler.yml`)**: `concurrency.cancel-in-progress: true`와 잠긴 `npm ci --ignore-scripts`로 0토큰 결정론적 검증, `anti_tamper` 평가 게이트, 계약/커버리지 바닥값, PR Diff 커버리지(`>= 90%`), Gitleaks, `secret:scan`, `npm audit --audit-level=high`를 수행합니다.
4. **주간 스케줄 (`ci-security.yml`, `codification-weekly.yml`)**: 주 1회 CodeQL(`actions`, `javascript-typescript`)과 주간 요청 코드화 보고서(`npm run harness:codify -- --json`)를 실행합니다.
5. **보호 릴리스 (`plugin-release.yml`)**: `main` 위 SemVer 태그 푸시 시 보호된 `environment: release`에서 빌드·검증·BRAT 자산(`main.js`, `manifest.json`, `styles.css`)을 게시합니다.

## 2. R1 보안 업데이트 예외 정책

- 일반 의존성 업데이트는 `.github/dependabot.yml`의 7~14일 쿨다운을 따릅니다.
- **`high`/`critical` 보안 권고(`CVSS >= 7.0`)**는 쿨다운 일수 미충족 시에도 0일 즉시 업데이트를 진행하되, 자동 병합은 금지(`security_automerge: false`)하고 수동 리뷰·CI 통과 후 병합합니다.

## 관련 문서

- [QA 및 CI/CD 운영 가이드](../../05.operations/01.guides/0003-qa-cicd-workflow.md)
- [GitHub Repository Surface](../../../.github/repository-surface.md)
