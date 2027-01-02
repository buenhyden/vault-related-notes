---
title: "GitHub Repository Surface"
version: "1.5.13"
type: "common/readme"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# GitHub Repository Surface

## 내용 계약

### 본문과 규칙

#### Surface Responsibility

##### Purpose and Readers

이 디렉터리는 파생 Obsidian 플러그인 저장소(`workspace_mode: "derived"`)인 Vault Related Notes의
GitHub 전용 metadata, PR 검증·보안·리뷰 트리아지 워크플로우, 그리고 BRAT 배포용 플러그인 릴리스
자동화를 보관합니다.

루트에 README가 없으면 GitHub가 `.github/`에서 저장소 README를 찾기 때문에 이
파일의 이름은 `README.md`가 아니라 `repository-surface.md`입니다. 이곳에 README
이름의 파일을 하나 더 두면 그 역할을 두고 루트 index와 경쟁하게 됩니다.

###### Audience
workflow, check, GitHub metadata를 변경하는 infra 담당자와, 이 저장소가 선언한
GitHub 동작을 evidence로 인용하기 전에 확인해야 하는 agent를 대상으로 합니다.


##### Inputs and Outputs

이곳이 소유하는 대상은 workflow, check helper, workflow helper script, issue 및
pull request form, `CODEOWNERS`, security policy, workflow scanner 설정입니다.

AI instruction layer는 이곳이 소유하지 않습니다. 공통 authority는 `.agents/`에
있고, Claude와 Codex는 각자의 디렉터리에 provider-native adapter를 둡니다.

#### Contents

##### Current Items

`workflows/`는 실행 topology를, `checks/`와 `scripts/`는 native helper를,
issue 및 PR form은 협업 입력을 제공합니다. 아래 Documents 표는 직접 구성 요소로
안내하고 Workflow Inventory는 실제 workflow consumer와 연결됩니다.

###### Documents

| Path | Purpose |
| --- | --- |
| `workflows/` | CI/CD·보안·릴리스·저장소 자동화 job |
| `checks/` | coverage 준비와 활성 스택의 프로젝트 선언 기준을 검사하는 quality-check helper |
| `scripts/` | 생성·트리아지·초고속 검증·로컬/PR Diff 커버리지·고자율 병합 가드·주기적 요청 전환 분석 로직을 YAML 밖에 두기 위한 workflow helper(`triage-pr-review.mjs`, `verify-fast.mjs`, `check-coverage-local.mjs`, `check-diff-coverage.mjs`, `guarded-merge-check.mjs`, `request-codification-review.mjs` 등) |
| `ISSUE_TEMPLATE/` | 구조화된 bug 및 feature request form |
| [PULL_REQUEST_TEMPLATE.md](./PULL_REQUEST_TEMPLATE.md) | PR 추적성, Code Review Focus(위험 등급·보안 불변량), validation evidence, risk checklist |
| [CODEOWNERS](./CODEOWNERS) | 플러그인 제품·거버넌스·인프라 경로별 코드 소유자(`@buenhyden`) 매핑; 팀 확장 시 `require_code_owner_reviews`와 함께 소유자를 분리합니다 |
| [SECURITY.md](./SECURITY.md) | 취약점 보고 정책 |
| `dependabot.yml` | dependency update 일정과 그룹 구성 |
| `labeler.yml` | labeler workflow가 읽는 path-to-label map |
| [zizmor.yml](./zizmor.yml) | workflow scanner 설정 |
| [actionlint.yaml](./actionlint.yaml) | PR 전용 runner label의 Actionlint 구문 인식 설정; 실제 runner 등록 증거는 아님 |

##### Classification


하위 구분: `workflows/`는 실행 topology, `checks/`와 `scripts/`는 native helper,
issue·PR form은 협업 입력, `CODEOWNERS`·`SECURITY.md`·scanner 설정은 저장소
정책 파일입니다. 정본은 이 파일들 자체이며, 이 문서와 Workflow Inventory는 그 위치를
안내하는 비권위 기록입니다. 디렉터리 항목은 생성된 site index가 아니라 원본 저장소
위치를 가리킵니다.

#### Workflow

##### Create and Review


변경 범위를 담당 Task에 연결하고 `python3 scripts/validation/delivery.py workflows`,
`python3 scripts/validation/delivery.py metadata`, `bash scripts/ws.sh validate`로
검증합니다. 실제 hosted 결과와 활성화 여부는 담당 Task의 관측 증거로 확인합니다.

###### Authority Boundary
[GitHub Repository Governance](../docs/00.workspace/03.process/0004-github-repository-governance.md)는
branch protection, code owner, Actions 보안, token, secret 및 code scanning,
required check, AI instruction layer에 대한 Stage 00 authority입니다. 이 surface는
그 authority를 반영합니다.

이 안내서는 native file과 그 소비자를 설명할 뿐, 별도의 병렬 규칙 집합을 소유하지
않습니다. [CI/CD Workflow](../docs/00.workspace/03.process/0001-ci-cd-workflow.md)는 실행과
release 경계를,
[Environment Readiness](../docs/00.workspace/05.environment/0001-environment-readiness.md)는
전제 조건 분류를,
[Quality Standards](../docs/00.workspace/04.quality/0005-quality-standards.md)는
evidence와 조건부 application coverage를 소유합니다. validation profile은
명시적 pre-commit workflow와 별개로 각자의 전제 조건을 선택합니다.

###### Workflow Inventory

| Workflow | Classification | Purpose |
| :--- | :--- | :--- |
| `ci-global.yml` | CI/CD workflow | `main` 대상 PR의 base SHA와 실제 candidate에 묶인 canonical `changed --stage pr` 계획을 한 controller에서 한 번 선택하고 변경 경로에 맞는 도구와 leaf만 실행합니다. 앱·`.github/scripts/` 영향 PR에서는 `pre-commit`이 정적 검증(`lint`, `typecheck`)을, `test-coverage`가 단일 빌드·테스트·커버리지(`test:coverage`, 활성 단위·계약·통합 테스트, `src/core.ts` 90% 임계값, `package.json`의 `coverageFloors`인 `main.js` 95%·`src/wiki.ts` 90% 및 PR 변경 라인 90% Diff 커버리지)를 `npm ci --ignore-scripts` 기반으로 담당하며, `ci-result`가 두 작업의 결과를 필수 검사 하나로 집계합니다. 통합 push에서는 동일 QA를 반복하지 않습니다. |
| `ci-template-contracts.yml` | CI/CD workflow | 거버넌스·문서·템플릿·워크플로우·검증 스크립트·계약 테스트 경로(`.agents/**`, `.claude/**`, `.codex/**`, `.github/**`, `docs/**`, `scripts/**`, `tests/template_contract/**` 등)를 변경하는 `main` 대상 PR 또는 `workflow_dispatch`에서만 `scripts/qa/contract-shards.py`(`parallel`/`serial` 두 runner)와 `template-feedback` Skill 시험을 실행하여 일반 플러그인 코드 PR의 CI 과부하를 분리합니다. |
| `ci-security.yml` | Security workflow | GitHub-hosted `ubuntu-latest` `main` 대상 PR 실행에서 독립 Gitleaks secret scan을 커밋과 전체 파일에 실행하고 redacted SARIF를 하루 동안 보존하며, 변경된 workflow와 Python 파일을 `.pre-commit-config.yaml`이 고정한 `zizmor`·`actionlint`·`ruff-check`로 검사하고 `ty`로 모든 Python 파일을 검사하며, Node 26에서 `npm run audit:high`(`npm audit --audit-level=high`)로 고위험 npm 취약점을 차단합니다(로컬 훅을 거치지 않는 Dependabot·웹 편집 대응). schedule/manual에서는 trusted main의 전체 보안 검증(`validate-security.sh`), 의존성 감사(`security.py dependency-audit`), 그리고 CodeQL(`actions, javascript-typescript, python`) 분석을 실행합니다. 통합 push의 중복 검사는 없습니다. |
| `pr-lint.yml` | CI/CD workflow | GitHub-hosted `ubuntu-latest` `main` 대상 PR 실행에서 base revision의 `.cz.toml` commit schema로 Pull Request 제목 형식을 검증합니다. |
| `plugin-release.yml` | Release automation | `manifest.json`·`package.json`의 버전과 같은 태그가 push되면 Protected `environment: release` 경계 아래 `main` 조상 확인, 버전 일치, `lint-format`, `npm run lint`, `npm run typecheck`, 빌드·시험 뒤 `main.js`, `manifest.json`, `styles.css`를 Draft GitHub Release에 올리고 바이트 대조 후 공개합니다. BRAT이 이 Release로 설치·업데이트합니다. |
| `labeler.yml` | Repository automation | 저장소 metadata(`.github/labeler.yml`)와 trusted base의 `.github/scripts/triage-pr-review.mjs`를 사용해 `main` 대상 PR에 경로 라벨(`plugin`, `documentation`, `governance`, `cicd`, `scripts`, `tests`, `template`), 크기 라벨(`size/XS`~`size/XL`, lockfile 제외), 고위험 리뷰 라벨(`review/high-risk`) 및 Job Summary를 자동 부여합니다. PR head를 checkout하거나 실행하지 않습니다. |
| `stale.yml` | Repository automation | 30일 동안 활동이 없는 issue와 PR에 `status: stale` 라벨만 붙입니다. 자동으로 닫지 않으며 상태 판단은 담당자와 소유 Task가 합니다. QA나 merge 요건이 아닙니다. |

###### Evidence Boundary
- inventory와 governance 문서는 의도한 GitHub 동작을 설명할 뿐이며, required check, branch protection, CODEOWNERS review 강제, environment, code scanning, secret scanning이 활성화되어 있음을 증명하지 않습니다.
- `bash scripts/ws.sh validate`, workflow validator, metadata validator, security validation, harness replay의 로컬 명령 출력은 해당 checkout에서 저장소 로컬 명령이 어떻게 동작했는지만 증명합니다.
- hosted workflow evidence에는 GitHub Actions run/check 식별 정보가 있어야 합니다. server-side 강제를 주장하려면 저장소 설정 또는 API evidence가 있어야 합니다.
- derived project의 엄격한 검사는 placeholder가 교체되고 `DERIVED_PROJECT_REQUIRED=true`나 활성 stack manifest 같은 활성화 설정이 갖춰진 뒤에만 시작됩니다.
- 활성 stack의 coverage 기준은 프로젝트가 위험·baseline·측정 환경에 맞게 `COVERAGE_THRESHOLD`로 선언합니다. workflow의 `vars.COVERAGE_THRESHOLD` 참조는 구성 경로일 뿐 GitHub 변수 설정이나 hosted 실행의 증거가 아닙니다. `package.json`의 `coverageFloors`에 적은 파일은 전체 합계에서 빼고 자기 바닥값으로 따로 판정합니다.
- coverage 자동 탐색은 예제·템플릿·빌드 출력 경로를 제외합니다. 그 위치의 보고서를 의도적으로 사용할 때는 `COVERAGE_FILE`을 명시하며, producer가 이번 실행에서 생성한 보고서여야 합니다.
- 모든 job은 GitHub-hosted `ubuntu-latest` runner에서 실행합니다. 이 저장소는 self-hosted runner를 등록하지 않습니다. 활성 스택 검증·커버리지·보안 감사 job은 Node 26과 의존성 캐시(`npm`, `pip`)를 사용하며, 플러그인 릴리스 job(`plugin-release.yml`)은 캐시 포이즈닝 방지를 위해 캐시 없이 클린 설치로 실행됩니다.
- 이 파생 플러그인 저장소의 유일한 릴리스 경로는 `plugin-release.yml`입니다.

###### GitHub Governance Change Boundary
- workflow와 GitHub metadata 변경은 governed intake, 활성 stack manifest, template-extension task가 구체적인 stack을 선언하지 않는 한 stack 중립을 유지해야 합니다.
- 로컬 workflow validation은 저장소 파일의 동작만 증명하며, GitHub server-side branch protection, required check, environment protection, CODEOWNERS review 강제를 증명하지 않습니다.
- 승인으로 `.github/**` 편집을 허가할 수 있지만, 각 변경에는 여전히 소유 Spec Task evidence, 명시적인 risk note, 그리고 `delivery.py workflows`, `delivery.py metadata`, `bash scripts/ws.sh validate`를 통한 대응 검증이 필요합니다.
- 외부 skill의 CI/CD, Docker, deployment, secret 패턴은 adapter 입력입니다. 별도의 governed activation record 없이 clone 시점 secret, 기본 deployment 대상, stack 전용 job을 base template에 추가해서는 안 됩니다.

###### Working Agreement
서술형 inventory를 실제 workflow 파일과 일치하게 유지합니다.
`scripts/validation/repo_metadata.py`는 행 coverage와 classification을 검사하고,
workflow topology와 실행은 YAML과 해당 script가 계속 소유합니다.
handoff 전에 `python3 scripts/validation/delivery.py workflows`,
`python3 scripts/validation/delivery.py metadata`,
`bash scripts/ws.sh validate`로 검증합니다.

##### Change and Retirement

이 안내서는 상태 전이나 승격 절차를 따로 두지 않습니다. workflow나 GitHub metadata 변경은 위 Working Agreement의 검증을 거쳐 담당 Task의 관측 증거로 닫히며, 더 이상 소비자가 없는 항목은 Workflow Inventory와 Documents 표에서 함께 제거합니다.

#### Related Documents

##### Upstream and Downstream

이 surface의 변경은 담당 Task가 소유하며, 실제 hosted 동작과 운영 의무는 각 프로젝트의 [Operations](../docs/05.operations/README.md)에서 정하고 관측으로 확인합니다.

##### Policy and Templates

- CI/CD 및 infrastructure 소유권: [`.agents/roles/infra-devops.md`](../.agents/roles/infra-devops.md)
- 승인 경계: [`docs/00.workspace/04.quality/0001-approval-boundaries.md`](../docs/00.workspace/04.quality/0001-approval-boundaries.md)
- Git workflow 및 PR 정책: [`docs/00.workspace/03.process/0003-git-workflow.md`](../docs/00.workspace/03.process/0003-git-workflow.md)
- GitHub 저장소 governance: [`docs/00.workspace/03.process/0004-github-repository-governance.md`](../docs/00.workspace/03.process/0004-github-repository-governance.md)
