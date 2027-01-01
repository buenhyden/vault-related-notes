---
title: "QA 및 CI/CD 운영 가이드"
version: "1.0.5"
type: "operation/guide"
status: "active"
owner: "Ops Manager"
updated: "2027-01-01"
layer: "operations"
artifact_id: "GDE-0003"
review_trigger: "On CI workflow, pre-commit hook, toolchain version, or coverage gate changes"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# QA 및 CI/CD 운영 가이드

## 내용 계약

### 본문과 규칙

#### Purpose

##### Audience

- Vault Related Notes 플러그인 소스(`src/`, `tests/application/`)와 워크스페이스 거버넌스·CI 설정을 수정하고 PR을 제출하는 maintainer 및 기여자
- 로컬 훅, 검증 프로필, GitHub Actions 결과를 확인하고 릴리스를 수행하는 운영 담당자와 AI 에이전트

##### Outcome

독자는 한 번의 초기 설정으로 로컬 Git 훅(`pre-commit`, `commit-msg`, `pre-push`, `pre-push.legacy`)을 활성화하고, 개발·커밋·푸시·PR·정기 보안·릴리스 각 단계에서 중복 빌드·중복 테스트 없이 필요한 검증만 정확히 실행하고 통과 여부를 판정할 수 있습니다.

#### Prerequisites

##### Environment

- 활성 워크플로우 7개: `.github/workflows/`의 `ci-global.yml`, `ci-template-contracts.yml`, `ci-security.yml`, `pr-lint.yml`, `plugin-release.yml`, `labeler.yml`, `stale.yml`
- Node.js 26.15.1(`.node-version`) 및 `npm` (`package-lock.json` 기준 `npm ci`)
- Python 3.14.11(`.python-version`). 로컬, WSL, CI가 모두 이 버전을 씁니다. 3.13 이하에서는 저장소 스크립트 대부분이 문법 오류로 실행되지 않습니다. WSL에서는 시스템 Python(3.12)이 아니라 uv로 설치한 3.14.11을 쓰고, `ws env`도 이 Python으로 설치하고 실행합니다. `pre-commit` 훅은 `python3.14`로 실행됩니다. 에이전트 보호 훅은 `PATH`의 `python3`가 3.13 이하이면 실행되지 못해 명령을 막지 못합니다.
- 기준 브랜치를 checkout하는 `labeler.yml`과 `pr-lint.yml`은 버전 파일 대신 숫자를 직접 적습니다. Python이나 Node를 새 버전으로 올릴 때는 버전 파일, 이 두 워크플로, `package.json`과 `package-lock.json`의 `engines`, [Environment Readiness](../../00.workspace/05.environment/0001-environment-readiness.md), `README.md`, 이 목록을 함께 고치고, `scripts/setup/validation-env.in`의 명령에 적힌 버전을 바꿔 잠금 파일을 다시 만듭니다. Python의 마이너 버전이 바뀌면 `.pre-commit-config.yaml`의 `python3.14`와 `.ruff.toml`의 `target-version`, `ty.toml`의 `python-version`, `.agents/governance/provider-support.md`도 고칩니다.
- TypeScript 타입 검사와 `main.js` 빌드의 기준은 ES2025입니다(`tsconfig.json`, `esbuild.config.mjs`).
- Git 및 Bash (Windows 환경에서는 Git Bash 사용, `.workspace-env/venv/Scripts`와 `.workspace-env/node-tools/node_modules/.bin`을 `PATH`에 포함)
- 고정 검증 도구(`PyYAML 6.0.5`, `pre-commit 4.7.0`, `ruff 0.17.8`, `ty 1.5.0`(pre-commit이 설치), `yamllint 1.38.0`, `shellcheck 0.11.0`, `markdownlint-cli2 0.23.0`)
- PR 생성·조회·병합 시 인증된 GitHub CLI(`gh`)

##### Authority

- 이 가이드는 정책 규범([CI/CD Workflow](../../00.workspace/03.process/0001-ci-cd-workflow.md), [Git Workflow](../../00.workspace/03.process/0003-git-workflow.md))이나 승인 경계([Approval Boundaries](../../00.workspace/04.quality/0001-approval-boundaries.md))를 대체하지 않습니다.
- 로컬 훅 설치, 개발 중 테스트·린트 실행은 현재 저장소 작업 범위 내에서 수행합니다.
- 원격 push, PR 생성·병합, 릴리스 태그 push는 [Approval Boundaries](../../00.workspace/04.quality/0001-approval-boundaries.md)의 사용자 승인 또는 유효한 위임 범위를 따르며, `main` 직접 push와 `gh pr merge --admin`은 예외 없이 금지됩니다.

#### Procedure

##### Steps

| Step | Action | Expected Result | On Failure |
| --- | --- | --- | --- |
| 1 | 클론 직후 `npm ci`, `bash scripts/harness/install-push-guard.sh`, `git config --local commit.template .gitmessage`를 실행하고 `bash scripts/ws.sh setup`으로 확인합니다. | `pre-commit`, `commit-msg`, `pre-push` 훅이 설치되고 `push guard: linked`와 `commit.template: .gitmessage`가 출력됩니다. | `core.hooksPath`가 설정되어 있다면 범위를 확인한 뒤 해제하거나 사용자 정의 훅 체인에 `scripts/harness/git-hooks/pre-push`를 연결합니다. |
| 2 | `main`에서 토픽 브랜치(`feat/`, `fix/`, `docs/`, `ci/` 등)를 생성하고 구현 중 `npm run format`(모양 정리), `npm run verify:fast`(5초 미만 고속 검증: `oxfmt --check` + `.oxlintrc.json` 포함 `oxlint` + 증분 `tsc --noEmit` + 순수 단위 테스트), `npm run test:contract`(매니페스트·번들·샘플 볼트 비파괴·URL/토큰 정화·성능 가드레일·골든 평가 무결성), 필요 시 `npm run test:integration`(번들 통합) 또는 PR 전 단일 원샷 `npm run check`(`lint` + `typecheck` + `test:coverage` + `check-coverage-local.mjs`)와 `npm run test:coverage:diff`, `npm run audit:high`를 실행합니다. | `oxlint` 0 warnings/0 errors(`src/` `process.env`·`child_process` 차단 포함), 증분 `tsc --noEmit` 종료 코드 0, 단위·계약·통합 시험 전체 PASS 및 LCOV 바닥값(`src/core.ts >= 90%`, `src/wiki.ts >= 90%`, `main.js >= 95%`)·PR Diff 커버리지(>= 90%) 통과가 출력됩니다. | 실패한 린트·타입·테스트·커버리지 항목을 수정하고 다시 실행합니다. 빌드 산출물(`main.js`)은 추적하지 않습니다. |
| 3 | 거버넌스·문서·워크플로우·스크립트를 수정한 경우 `bash scripts/ws.sh validate --profile changed --base HEAD --stage author`로 영향 범위를 검증하고, 프런트엔드 Spec(`Frontend Design Contract`) 변경 시 `python3 scripts/validation/readiness.py design-initialization`도 함께 확인합니다. | 선택된 정규 리프와 `DESIGN.md` 초기화 검증이 모두 종료 코드 0으로 통과합니다. | 실패한 리프의 개별 명령(`delivery.py`, `documents.py`, `readiness.py`, `transitions.py`, `runtime.py`)으로 원인을 재현하고 수정합니다. |
| 4 | 논리 변경 단위로 스테이징하고 Conventional Commits 형식으로 `git commit`을 실행합니다. | `pre-commit`(위생·`gitleaks`·staged 린터·플러그인 `plugin-lint` `oxfmt`+`oxlint`·Python `ruff-check`+`ty`·경량 `validate-docs-schema`)과 `commit-msg`(`commitizen` + 예외 가드)가 통과하며 커밋이 생성됩니다. | 훅이 거부하면 원인을 수정 후 재스테이징합니다. `--no-verify`나 `SKIP` 우회는 사용하지 않습니다. |
| 5 | 토픽 브랜치를 `origin`에 푸시하고 `.github/PULL_REQUEST_TEMPLATE.md`(Code Review Focus·Validation Evidence 포함)를 채워 `main` 대상 PR을 생성합니다. | `pre-push` 가드, `plugin-pre-push`(`typecheck` + `test:unit`) 통과 후, GitHub Actions(`main` 대상)에서 `pr-lint.yml`, `ci-security.yml`(Gitleaks + `zizmor`·`actionlint`·`ruff-check`·`ty` + `npm audit --audit-level=high`), `labeler.yml`(경로·`size/*`·`review/high-risk` 라벨 + Job Summary), `ci-global.yml`이 실행되며, 거버넌스·템플릿·워크플로우·스크립트 경로를 수정한 PR에서는 `ci-template-contracts.yml`도 함께 실행됩니다. | `ci-global.yml`에서 앱 영향 PR은 `pre-commit`(정적 `oxfmt`/`oxlint`/`tsc`)과 `test-coverage`(단일 `test:coverage` + `src/core.ts` 90%·`src/wiki.ts` 90%·`main.js` 95% 바닥값 + PR 변경 라인 90% Diff 커버리지)를, 비-앱 PR은 거버넌스 검증을 확인하고, 거버넌스/스크립트/워크플로우 PR에서는 `ci-template-contracts.yml`의 `contract-tests`를 확인해 실패 항목을 수정합니다. |
| 6 | 모든 필수 PR 체크 PASS와 위험 등급(`low`/`medium`/`high`)에 맞는 코드 리뷰(설계·플러그인 보안 불변량·경계 조건, `review/high-risk` 시 독립 read-only 또는 1인 직접 리뷰)·승인을 확인한 뒤 Spec Package를 바꾸거나 Task가 커밋을 인용하는 PR은 Merge Commit, 그 밖의 PR은 Squash Merge로 병합하고 토픽 브랜치를 정리합니다. | `main`에 변경이 통합되고 병합된 원격/로컬 토픽 브랜치가 정리되며 `main`과 `origin/main`이 일치합니다. | 실패·보류 중인 체크, 미해결 리뷰 대화, 충돌이 있으면 병합을 중단하고 원인을 해결합니다. `--admin` 강제 병합은 금지됩니다. |
| 7 | 플러그인 릴리스 시 `manifest.json`과 `package.json` 버전을 동일하게 올려 `main`에 병합한 뒤, `v` 접두사 없는 동일 버전 태그(예: `0.5.2`)를 푸시합니다. | `.github/workflows/plugin-release.yml`이 Protected `environment: release` 경계 아래 무캐시 클린 환경에서 `main` 조상·버전 일치·`lint-format`·`npm run lint`·`npm run typecheck`·`npm test`를 통과한 뒤 `main.js`, `manifest.json`, `styles.css` 3개 자산을 검증해 GitHub Release로 공개합니다. | 자산 검증 실패 시 Draft Release 상태로 중단됩니다. 원인 수정 후 새 버전 또는 정리 절차에 따라 복구하며, 공개된 태그·자산은 덮어쓰지 않습니다. |

##### Expected Results

- 개발 중: `npm run verify:fast` (5초 미만 고속 루프: `oxfmt --check`·`oxlint`·증분 `tsc`·`test:unit`), `npm run test:contract` (매니페스트·샘플 볼트 비파괴·URL/토큰 경계·성능 가드레일·골든 평가 무결성), `npm run test:integration` (번들+통합), `npm run check` (`lint` + `typecheck` + `test:coverage` + `check-coverage-local.mjs`), `npm run test:coverage:diff` (PR 변경 라인 >= 90%), `npm run audit:high` (`npm audit --audit-level=high`)
- 커밋 시점: staged 파일 대상 린터 1회 실행(`yaml-lint`/`tracked-markdown-lint`/`shell-lint` 중복 없음), JS/TS/CSS/JSON 변경 시 `plugin-lint`(`oxfmt --check` + `oxlint`) + `final-index-style` 실행. Python은 바뀐 파일에 `ruff-check`, 전체에 `ty` 실행. 모든 Spec Package를 평가하는 `doc-readiness`와 `lifecycle-corpus`는 커밋에서 돌지 않음. 애플리케이션 파일만 바꾼 PR은 둘 다 실행하지 않음. 그 밖의 PR은 `lifecycle-corpus`를 실행하고, 일반 문서만 바꾼 경우가 아니면 `doc-readiness`도 실행함
- 푸시 시점: `protected-branch-push` + `plugin-pre-push`(`tsc --noEmit` + `test:unit`, 앱·`.github/scripts/`·`manifest.json` 변경 시)
- PR 시점(`main` 단일 대상): 앱·`.github/scripts/`·`.oxlintrc.json`·provider JSON 영향 PR에서 `npm ci --ignore-scripts` 기반으로 `oxfmt --check`와 `oxlint` 1회, `tsc --noEmit` 1회, `esbuild` 1회, `node --test` 1회, 바닥값·PR 변경 라인 90% Diff 커버리지 검사 1회만 실행되며 `npm`/`pip` 캐시가 재사용됨(매니페스트·락파일 변경 시 `version-drift` 병행); 비-앱 PR은 앱 검증 및 커버리지가 `N/A`로 스킵됨; `contract-tests`는 거버넌스·템플릿·워크플로우·스크립트 경로를 바꾸는 PR에서만 `ci-template-contracts.yml`의 병렬/단독 두 runner로 실행됨; `security-audit`은 Gitleaks와 함께 변경된 workflow·Python 파일을 `zizmor`·`actionlint`·`ruff-check`로, 모든 Python 파일을 `ty`로, npm 의존성을 `npm audit --audit-level=high`로 검사함
- PR 리뷰 트리아지(`labeler.yml`): PR head를 체크아웃하지 않고 trusted base의 `.github/scripts/triage-pr-review.mjs`로 경로 라벨, `size/XS`~`size/XL`(lockfile 제외), `review/high-risk`(경로 정본은 [`triage-pr-review.mjs`](../../../.github/scripts/triage-pr-review.mjs), 이름 변경 이전 경로 포함) 라벨 및 Job Summary 리뷰 포커스를 자동 생성함
- 주간/수동 보안(`ci-security.yml`): `validate-security.sh`, `security.py dependency-audit`(`npm audit --audit-level=high`), CodeQL(`actions, javascript-typescript, python`, `CODE_SCANNING_REQUIRED=true` 시 Security 탭 업로드)이 `main` 기준으로 실행됨
- 릴리스 시점: `plugin-release.yml`이 Protected `environment: release` 아래 유일한 릴리스 생산자로 동작하며 `package-manager-cache: false` 무캐시 환경에서 `lint-format`, `npm run lint`, `npm run typecheck`, `npm test` 및 BRAT 3개 자산의 바이트 무결성을 검증함
- GitHub 저장소 서버 설정 기준: `main` 브랜치 보호(PR 필수, 필수 상태 체크 `CI Result / selected checks`·`Local security and secret checks`·`lint-pr`, `enforce_admins: true`, 강제 push/삭제 금지, 대화 해결 필수), `delete_branch_on_merge: true`, squash 커밋 제목은 PR 제목(`squash_merge_commit_title: PR_TITLE`), `allow_rebase_merge: false`, 공개 저장소 Actions 변수 `CODE_SCANNING_REQUIRED=true` 유지(실제 활성화 여부는 GitHub API/설정 화면으로 별도 확인)

#### Troubleshooting

##### Symptoms

- **Windows에서 `bash` 또는 `python3` 실행 실패**: 기본 `bash`가 WSL 스텁에, `python3`이 Windows Store 스텁에 연결되어 `ws.sh`나 계약 테스트가 실패할 수 있습니다.
- **`pre-commit` 또는 `pre-push` 훅이 동작하지 않음**: 클론 직후 훅이 설치되지 않았거나 `core.hooksPath`가 외부 경로로 우회된 상태입니다.
- **PR `test-coverage` 실패**: `src/core.ts` 라인 커버리지가 90% 미만이거나, `src/wiki.ts`(90%) 또는 번들 `main.js`(95%)가 `package.json`의 `coverageFloors` 바닥값보다 낮거나, `coverage/lcov.info`가 현재 실행에서 생성되지 않은 경우입니다.
- **커밋은 통과했는데 PR `doc-readiness`·`lifecycle-corpus` 실패**: 이 두 검사는 커밋 훅에서 돌지 않습니다. Spec Package를 고친 경우 push 전에 `python3 scripts/validation/readiness.py doc-readiness`와 `python3 scripts/validation/documents.py lifecycle`을 직접 실행합니다.
- **PR `Scan workflows and Python` 단계 실패**: 로컬 훅을 거치지 않은 workflow나 Python 변경에 `zizmor`·`actionlint`·`ruff-check`·`ty` 지적 사항이 있거나, 파일에서 Gitleaks가 시크릿으로 보이는 값을 찾은 경우입니다. 로그에 파일과 줄이 나오고 값은 가려집니다.
- **문서 라이프사이클 전이(`transitions.py`) 실패**: 거버넌스 문서 내용을 수정하면서 frontmatter `version`과 `updated`를 함께 올리지 않은 경우입니다.

##### Next Action

- Windows 셸 경로 문제: Git Bash를 사용하고 `.workspace-env/venv/Scripts` 및 `.workspace-env/node-tools/node_modules/.bin`을 작업 로컬 `PATH` 앞에 추가해 재실행합니다(전역 셸 프로필은 변경하지 않음).
- 훅 미동작: `bash scripts/ws.sh setup`으로 진단 후 `bash scripts/harness/install-push-guard.sh`로 설치합니다. 해결되지 않으면 Infra DevOps 소유자에게 에스컬레이션합니다.
- 커버리지·린트·보안 감사 실패: 로컬에서 `npm run lint`, `npm run test:coverage`, `python3 scripts/validation/security.py dependency-audit`로 재현해 수정합니다. 의존성 취약점이나 시크릿 노출 의심 시 즉시 작업을 중단하고 Security Engineer 및 [SECURITY.md](../../../.github/SECURITY.md) 절차로 에스컬레이션합니다.
- Gitleaks 실패: 로컬에서 `gitleaks dir . --config .gitleaks.toml --redact --verbose --no-banner`로 재현합니다. 실제 시크릿이면 값을 폐기하고 새로 발급한 뒤 위 에스컬레이션 절차를 따릅니다.
- `zizmor`·`actionlint`·`ruff-check`·`ty` 실패: 로컬에서 `pre-commit run zizmor --all-files`, `pre-commit run actionlint --all-files`, `pre-commit run ruff-check --all-files`, `pre-commit run ty --all-files`로 재현해 수정합니다.
- 문서 계약·전이 실패: `python3 scripts/validation/documents.py contracts --mode all`과 `transitions.py` 출력에 따라 `version`/`updated` 및 양식을 교정하고 Docs Governance 소유자에게 확인을 요청합니다.

## 적용과 확인

### 확인 기준

- 문서 계약 검증: `python3 scripts/validation/documents.py contracts --mode paths --path docs/05.operations/01.guides/0003-qa-cicd-workflow.md`가 `validated=1 diagnostics=0`을 반환해야 합니다.
- 링크·라이프사이클 검증: `documents.py cross-links`, `documents.py lifecycle`, `transitions.py`, `readiness.py doc-readiness`가 모두 0 diagnostics여야 합니다.
- 실제 로컬/CI 실행 결과는 이 문서가 아니라 소유 작업 기록(PR 본문 또는 Spec Task)에 별도로 기록합니다.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [CI/CD Workflow Governance](../../00.workspace/03.process/0001-ci-cd-workflow.md) | PR 검증, 단일 소유자 중복 방지, 보안 감사, 플러그인 릴리스 규범 |
| requires | [Git Workflow Governance](../../00.workspace/03.process/0003-git-workflow.md) | `main` 단일 브랜치 전략, 커밋 컨벤션, 단계별 필수 검사 배분 |
| requires | [Agent Quality and Safety Standards](../../00.workspace/04.quality/0005-quality-standards.md) | 테스트·커버리지 증거 기준과 위험 등급별 검토 규칙 |
| cites | [Application Tests](../../../tests/application/README.md) | `oxlint`, `tsc`, `esbuild`, `node --test` 단위·통합 시험 및 90% 커버리지 실행 안내 |
| cites | [GitHub Repository Surface](../../../.github/repository-surface.md) | 활성 GitHub Actions 워크플로우 7종과 메타데이터 인벤토리 |
