---
title: "GitHub Repository Surface"
version: "2.0.0"
type: "common/readme"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# GitHub Repository Surface

이 디렉터리는 `Vault Related Notes`(Obsidian 데스크톱 플러그인, 100% TypeScript / Node 26 ESM)의 GitHub Actions 워크플로, Node 26 ESM 하네스·검증 스크립트, 보안/릴리스/의존성 정책 파일을 소유합니다. 외래 Python/Bash 스크립트와 `.github/checks/`·`ci-template-contracts.yml`은 Phase 2B 전환으로 완전 제거되었습니다.

## Workflows (`.github/workflows/`)

| File | Trigger | Responsibility |
| --- | --- | --- |
| `ci-global.yml` | PR to `main` | Node 26 단일 파이프라인: `verify:fast --strict-clean` → `validate:workspace` → `docs:upkeep` → `evaluator-gate.mjs` → `test:contract` → `test:coverage` + 바닥값 → `check-diff-coverage.mjs` → `template-feedback.test.mjs` |
| `ci-security.yml` | PR to `main`, Weekly Cron, Dispatch | Gitleaks SARIF + fail-closed `secret:scan` + R1 `audit:high` + 주간 CodeQL (`actions`, `javascript-typescript`) |
| `pr-lint.yml` | PR to `main` | 신뢰된 base SHA에서 `validate-workspace.mjs --pr-title`로 PR 제목 Conventional Commits 검사 |
| `plugin-release.yml` | SemVer 태그 푸시 (`environment: release`) | `npm run build` + `verify-version-sync.mjs` + `main.js`/`manifest.json`/`styles.css` BRAT 릴리스 자산 게시 |
| `codification-weekly.yml` | Weekly Cron, Dispatch | 읽기 전용 `npm run harness:codify -- --json` 주간 요청→거버넌스/스킬 전환 보고서 |
| `labeler.yml` | PR to `main` | `triage-pr-review.mjs` 기반 PR 규모·고위험 표면 분류 및 라벨 부여 |
| `stale.yml` | Scheduled | 비활성 이슈·PR 정리 |

## Native Node 26 ESM Scripts (`.github/scripts/`)

| Script | Responsibility |
| --- | --- |
| `verify-fast.mjs` | 5초 미만 고속 루프: 2B-R1 3폴더/2파일 레이아웃 가드(exit `2`) + `oxfmt --check` + `oxlint --deny-warnings` + 증분 `tsc --noEmit` + 단위 테스트 |
| `validate-workspace.mjs` | 0-Python 워크스페이스 통합 검증기: 2B-R1 레이아웃, 0 외래 Python/Bash, `workspace-profile.yaml` `2027.01.3`, 6역할 정합성, D2-A 언어 분리, 2027.01.01 모델, 8필드 원자 `tasks.md`, 상대 링크, Conventional Commits |
| `hook-runtime.mjs` | Antigravity·Claude·Codex 공용 Windows 네이티브 훅 런타임(`PreToolUse`, `PostToolUse`, `SessionStart`, `UserPromptSubmit`, `PreCompact`, 유한 `Stop` 자가 치유 + `.workspace-tmp/` 자동 삭제 + OTel JSONL 트레이스) |
| `guarded-merge-check.mjs` | 외부 표준 기반 3분류 고자율/보안/삭제 분류기(`auto-allow`/`require-approval`/`hard-deny`) 및 4대 `Guarded Autonomous Merge` 게이트 |
| `secret-scan.mjs` | `.agents/config/secret-scan-allowlist.json`(`1.0.0`, fail-closed exit `2`) 검증 및 시크릿 패턴/경로 스캐너 |
| `evaluator-gate.mjs` | 독립 `anti_tamper` diff 게이트(테스트 스킵·단언 제거·가드레일 변경 탐지) |
| `clean-workspace-tmp.mjs` | 작업 종료 시 `.workspace-tmp/` 내부 파일과 디렉터리 자체 완전 삭제 |
| `request-codification-review.mjs` | 주간(`weekly`) 요청→0토큰 가드·기존 스킬 병합·규칙 전환 및 30일 미사용 규칙 탐지 분석기 |
| `check-coverage-local.mjs` | 로컬 LCOV 바닥값 검사(`main.js >= 95%`, `src/wiki.ts >= 90%`, 잔여 `src >= 90%`) |
| `check-diff-coverage.mjs` | PR 변경 라인 LCOV 커버리지 게이트(`>= 90%`) |
| `triage-pr-review.mjs` | PR 규모 및 고위험 표면 분류(`src/wiki.ts`, `.oxlintrc.json` 등) |

## Repository Governance Metadata

- `CODEOWNERS`, `dependabot.yml`(R1 `high`/`critical` 0일 우회 + `security_automerge: false`), `PULL_REQUEST_TEMPLATE.md`, `ISSUE_TEMPLATE/`, `SECURITY.md`, `actionlint.yaml`, `zizmor.yml`.
- 관련 문서: [CI/CD 워크플로 정책](../docs/00.workspace/03.process/0001-ci-cd-workflow.md), [QA 및 CI/CD 운영 가이드](../docs/05.operations/01.guides/0003-qa-cicd-workflow.md).
