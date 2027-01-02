---
title: "2단계 파생 저장소 경화 구현 및 검증 결과"
version: "1.0.0"
type: "reference/audit"
status: "published"
owner: "Technical Writer"
updated: "2027-01-01"
layer: "references"
artifact_id: "AUD-0003-m0002"
scope: {"subject": "Vault Related Notes reference evidence", "layer": "reference"}
---
# 2단계 파생 저장소 경화 구현 및 검증 결과

## 내용 계약

### 본문과 규칙

#### Scope

##### Subject

본 감사 기록(`AUD-0003-m0002`)은 1단계 전수 감사(`AUD-0003-m0001`)와 `Project-Template` 10개 저장소 통합 확정 기준(`D1-A`~`D4-A`, `R1`~`R3`)에 따라 토픽 브랜치 `feat/vrn-derived-hardening`에서 수행한 `vault-related-notes` 특이 경화 구현(커밋 `62b3c3d`~`18ca582`, 6건)의 변경 범위, 실제 실행 검증 결과(`PASS`/`NOT_RUN`), 잔여 사항, 그리고 구현 중 추가 발견된 `Project-Template` 공통 코어 개선 제안 4건을 기록합니다. 원격 `origin` 푸시·PR 생성·보호 브랜치(`main`) 병합 및 `Project-Template` 2차 브리프 공통 코어 변경은 본 범위에 포함되지 않습니다.

##### Read Coverage

| Criterion | In-scope surface |
| --- | --- |
| 제품 테스트·커버리지·트리아지 보강 | `package.json`, `.github/scripts/check-coverage-local.mjs`, `.github/scripts/triage-pr-review.mjs`, `tests/application/wiki.unit.test.mjs`, `tests/application/triage-pr-review.unit.test.mjs` |
| CI 분리·릴리스 게이트·Claude 권한 경화 | `.github/workflows/{ci-global,ci-template-contracts,plugin-release}.yml`, `.github/repository-surface.md`, `.claude/settings.json`, `scripts/validation/{workflow_shape,workflow_phase,claude_permissions}.py`, 관련 계약 테스트 3모듈 |
| Obsidian AI 바인딩·스킬 4종·`REQ-0001`·오버레이 | `src/{README,AGENTS,CLAUDE}.md`, `.agents/rules/*.md`, `.claude/rules/obsidian-plugin.md`, `.claude/README.md`, `.agents/skills/{obsidian-*,wiki-api-client-contract}/**`, `.claude/skills/**`, `.agents/config/project-binding.json`, `.agents/knowledge/project-map.md`, `CLAUDE.md`, `docs/01.requirements/0001-project-intake.md`, `docs/99.templates/registry.json`, `scripts/{lib,harness,validation}/*` |
| 완료 Spec 34건 은퇴·문서 최신화·로컬 정리 | `docs/03.specs/0042` 및 `0045`~`0077` 제거, `docs/03.specs/README.md`, Stage 00 README 5종, `0005-quality-standards.md`, `0002-data-handling.md`, `WS-AD-0002`, `GDE-0003`, `tests/**/README.md`, `README.md`, `CONTRIBUTING.md`, `.workspace-capture/`, `.venv/`, `.workspace/**` 하위 잔존 번들 정리 |

#### Findings

| Finding ID | Requirement | Evidence | Classification | Action | Owner | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FND-0101 | QA-01, QA-04, SDLC-03 (`wiki.ts` 테스트·커버리지·트리아지) | 커밋 `62b3c3d`; `npm run check` PASS(82/82), `npm run test:unit` PASS(37/37), LCOV `main.js` 97.54%(floor 95%), `src/wiki.ts` 100.00%(floor 90%), `src/core.ts` 98.63%(threshold 90%) | confirmed | 유지(완료); `src/wiki.ts` 변경 시 PR 트리아지 `review/high-risk` 자동 적용 | Frontend Engineer / QA Inspector | `npm run check` 및 `npm run test:unit` exit 0 유지 |
| FND-0102 | CI-04, CI-05, AI-13, AI-04 (CI 분리·릴리스 게이트·Claude 권한) | 커밋 `8796e1e`; `delivery.py workflows`(7종), `delivery.py metadata`, `runtime.py contracts`, `yamllint`, `zizmor`, `actionlint`, `test_claude_permission_matching` 전부 PASS | confirmed | 로컬 검증 완료; PR 생성 후 Hosted GitHub Actions 및 `Settings → Environments → release` 보호 설정 확인 필요 | Infra DevOps | `ci-global.yml`·`ci-template-contracts.yml` Hosted PASS 및 `release` 환경 리뷰어 활성화 |
| FND-0103 | AI-05, AI-09, AI-17, AI-27, AI-28 (Obsidian 라우터·규칙·스킬 4종·`REQ-0001`·오버레이) | 커밋 `b5807d9`·`e808280`·`18b47da`; `render-provider-projections.py --check`, `skill-quality`(0F/0W), `doc-governance`, `verify-version-sync.mjs`, `test_edit_check_hook`, `test_policy_relocation`, `transitions.py --base main`(diagnostics=0) 전부 PASS | confirmed | 유지(완료); 4종 스킬 `draft → in-review → active` 3커밋 리플레이 무결성 확인 | Frontend Engineer / Product Manager | 투영 drift 0, `skill-quality` 0오류, `transitions.py` 0 diagnostics 유지 |
| FND-0104 | R2, C-08, DOC-07, DOC-14 (완료 Spec 34건 은퇴·문서 최신화·로컬 정리) | 커밋 `18ca582`; 미완료 Task/아이템 0건·외부 링크 0건 확인 후 34개 패키지 제거, `documents.py contracts`(267건 0오류), `cross-links`, `lifecycle`(119건 0오류), `doc-readiness`, `markdownlint-cli2`(33파일 0오류) PASS; `.workspace-capture/`·`.venv/`·잔존 번들 제거 | confirmed | 유지(완료); 은퇴된 Spec 34건은 Git 이력(`git-history-only`)으로 보존 | Governance Architect / Technical Writer | `documents.py lifecycle`·`cross-links`·`doc-readiness` 0오류 유지 |
| FND-0105 | QA-03, CI-01 (Windows 샌드박스 MSYS2 Bash 테스트 및 Hosted CI 미실행) | Windows 샌드박스 내 `bash.exe`가 `NtCreateDirectoryObject 0xC0000022`로 차단되어 `test_plugin_release.py`·`test_ci_boundaries.py` Bash 케이스 및 Linux/WSL 전체 `contract-shards.py`, 원격 Hosted CI 미실행(`NOT_RUN`) | unverified | `feat/vrn-derived-hardening` 푸시·PR 생성 후 Ubuntu Hosted Actions(`ci-global`, `ci-template-contracts`, `ci-security`, `pr-lint`) 또는 WSL에서 `contract-shards.py` 전량 실행 | Infra DevOps / QA Inspector | Hosted CI 필수 체크 및 `contract-shards.py` 전량 PASS 관측 |
| FND-0106 | AI-13 (GitHub 서버 측 `environment: release` 규칙 활성화) | `plugin-release.yml`에 `environment: release` YAML 선언은 완료했으나 서버 측 Required Reviewers·배포 브랜치 제한은 로컬 파일로 증명 불가(`NOT_RUN`) | unverified | 유지관리자가 GitHub 저장소 `Settings → Environments → release`에서 승인자 및 태그/브랜치 보호 규칙 구성 | Project Maintainers | GitHub Settings/API로 `release` 환경 보호 규칙 활성 상태 확인 |
| FND-0107 | Project-Template 제안 1 (`docs_links.py` `on.pull_request.paths` glob 오탐) | `docs_links.py` L625가 `.github/labeler.yml`의 `docs/99.templates/**`만 예외 처리하고 `.github/workflows/*.yml`의 `on.pull_request.paths` `docs/99.templates/**`는 런타임 권위 위반으로 오탐(임시로 `docs/**` 우회 적용) | conflict | `Project-Template` 2차 브리프에서 `docs_links.py`에 워크플로우 `on.pull_request.paths`의 `/**` 변경 경로 glob 예외 추가 | Platform Engineer (`Project-Template`) | `ci-template-contracts.yml`이 `docs/00.workspace/**`·`docs/99.templates/**` 정밀 필터로 `doc-readiness` 통과 |
| FND-0108 | Project-Template 제안 2 (`repository-vocabulary-4.0.1.json` 템플릿 문구 고정) | `.agents/knowledge/glossary.md` L104(`This template repository`) 수정 시 `doc-readiness`가 `docs/99.templates/01.contracts/repository-vocabulary-4.0.1.json`과 바이트 동치 실패 → 파생 저장소 수정 불가(원복) | conflict | `Project-Template` 공통 어휘 스냅샷에서 `"The source template repository"`로 중립화 후 2차 브리프 배포 | Governance Architect (`Project-Template`) | 파생 저장소 동기화 후 `doc-readiness` 통과 및 템플릿 시점 잔재 0건 |
| FND-0109 | Project-Template 제안 3 (파생 오버레이 `.agents/config/project-binding.json` 표준화) | `workflow_phase.py`, `claude_permissions.py`, `edit-check.py`, `policy_paths.py`, `validation_env_support.py`가 공통 스크립트에 하드코딩되어 파생 커스터마이징 시 공통 파일 수정 불가피 | gap | `Project-Template` `SPEC-0055`/`0059`에 `.agents/config/project-binding.json` 표준 스키마와 공통 로더 도입 | Platform Engineer (`Project-Template`) | 파생 저장소가 공통 스크립트 수정 없이 오버레이 JSON만으로 경로·권한·이동 설계 바인딩 |
| FND-0110 | Project-Template 제안 4 (Windows venv `python3` 래퍼 자동 생성) | `.workspace-env/venv/Scripts/`에 `python.exe`만 있어 `.pre-commit-config.yaml`의 `python3` 호출이 Windows Store 스텁으로 우회됨(임시 `python3` 심(shim)으로 커밋 훅 실행) | gap | `Project-Template` `scripts/setup/validation-env.py`가 Windows venv 생성 시 `python3.cmd`/`python3` 래퍼를 자동 생성하도록 보완 | Platform Engineer (`Project-Template`) | Windows 클론에서 별도 수동 래퍼 없이 `git commit` `pre-commit` 훅 즉시 통과 |

##### Evidence

1. **브랜치 및 6개 커밋 이력 (`feat/vrn-derived-hardening`, `main` 미변경·원격 미푸시)**:
   - `62b3c3d`: `feat(test): add wiki unit coverage, triage scope, and local LCOV floors` (5파일, +189/-3)
   - `8796e1e`: `ci(workflows): split template contract tests and harden release and Claude settings` (11파일, +193/-163)
   - `b5807d9`: `feat(agents): add src router, Obsidian rules, overlays, and draft domain skills` (35파일, +993/-40)
   - `e808280`: `docs(skills): move Obsidian domain skills to in-review` (8파일, +16/-16)
   - `18b47da`: `docs(skills): activate Obsidian domain skills in catalog` (9파일, +21/-17)
   - `18ca582`: `docs(specs): retire 34 completed Spec packages and refresh active docs` (118파일, +81/-11832)
2. **실행 검증 명령 및 실제 결과**:
   - `npm run format; npm run check; npm run test:unit` → **PASS** (`oxfmt` 34파일, `oxlint` 0w/0e, `tsc` 0e, 전체 82/82·단위 37/37 PASS, LCOV `main.js` 97.54%, `src/wiki.ts` 100.00%, `src/core.ts` 98.63%)
   - `node .agents/skills/obsidian-plugin-build-and-release/scripts/verify-version-sync.mjs` → **PASS** (`version=0.9.2, isDesktopOnly=true, runtimeDeps=0, assets=[main.js, manifest.json, styles.css]`)
   - `render-provider-projections.py --check` → **PASS** (`Provider projections are current.`)
   - `runtime.py contracts`, `harness-contract`, `skill-quality`, `doc-governance` → **PASS** (`skill-quality` Failures 0 / Warnings 0)
   - `delivery.py workflows`, `delivery.py metadata` → **PASS** (7 workflows 및 메타데이터 검증 통과)
   - `documents.py contracts --mode all`, `cross-links`, `lifecycle` → **PASS** (`validated=267 diagnostics=0`, 내부 링크 전체 유효, `documents=119 diagnostics=0`)
   - `transitions.py --base main` → **PASS** (`main..HEAD` 6커밋 전체 리플레이 `diagnostics=0`)
   - `readiness.py doc-readiness`, `design-initialization` → **PASS**
   - `docs_ownership.py`, `docs_a02b.py`, `workspace.py paths`, `path-portability`, `script-inventory` → **PASS**
   - `ruff check`, `ruff format --check`, `yamllint`, `markdownlint-cli2` → **PASS** (Python 12파일·워크플로우 3파일·Markdown 33파일 0오류)
   - 설치된 `pre-commit`·`commit-msg` 훅(6커밋 전체, `--no-verify` 미사용) → **PASS** (`zizmor`, `actionlint`, `gitleaks`, `ty`, `ruff`, `yamllint`, `markdownlint-cli2`, `oxfmt`, `oxlint`, `validate-docs-schema`, `commitizen`)
   - `unittest` 영향 계약 테스트 14개 모듈 → **PASS** (총 157 tests PASS, 템플릿 전용 6건 skip)
   - `test_plugin_release.py`·`test_ci_boundaries.py` Bash 서브프로세스 케이스 / Linux·WSL `scripts/qa/contract-shards.py` / Hosted GitHub Actions / 서버 측 `environment: release` → **NOT_RUN** (사유: Windows 샌드박스 MSYS2 제약 및 원격 미푸시)
3. **로컬 비추적 정리 증거**: `.workspace-capture/`(event/session/fragment/batch 모두 0행), 중복 `.venv/`(`.workspace-env/` 보존), `.workspace/**` 하위 구 입력 번들(`20261210-05-vault-related-notes-with-references-v4.ko`) 삭제 후 `git status --short` 빈 상태 확인.

##### Conflicts and Gaps

- **로컬 검증 완료 vs Hosted 검증 미완**: `FND-0105`·`FND-0106`은 PR 푸시와 GitHub 서버 설정 확인 전까지 미검증(`unverified`)으로 유지합니다.
- **공통 코어 동기화 대기**: `D4-A` 경계상 `Project-Template` `SPEC-0053`~`0060` 2차 브리프 수신 시 공통 훅 엔진·스킬 본문·`registry.json v11+`·`FND-0107`~`0110` 개선 사항을 동기화할 때, 본 저장소에서 선행 수정한 `workflow_phase.py`·`claude_permissions.py`·`edit-check.py`·`policy_paths.py`·`validation_env_support.py`의 오버레이 통합 여부를 대조해야 합니다.

#### Actions

##### Owners

- **Project Maintainers / Infra DevOps**: 사용자 승인 후 `feat/vrn-derived-hardening` 브랜치 `origin` 푸시 및 `main` 대상 PR 생성, Hosted Actions(`ci-global`, `ci-template-contracts`, `ci-security`, `pr-lint`) 전량 PASS 확인, GitHub `Settings → Environments → release` 보호 규칙 활성화.
- **Governance Architect / Platform Engineer (`Project-Template`)**: `FND-0107`~`0110` 4건의 추가 발견을 `SPEC-0053`~`0060` 2차 브리프에 반영하고, 2차 브리프 수신 후 `vault-related-notes` 동기화 착수.

##### Acceptance Conditions

- **이미 충족된 조건**: 제품 테스트·커버리지 바닥값(`npm run check`), 버전 동기화, 공급자 투영 정합성, 7종 워크플로우 및 메타데이터 정적 검증, 267문서 계약·교차 링크·119문서 라이프사이클·`main..HEAD` 6커밋 전이 리플레이, 영향 계약 테스트 157건, 6커밋 전체 `pre-commit`/`commit-msg` 훅이 모두 exit 0으로 확인되었습니다.
- **미검증(닫힘 대기) 조건**: (1) PR 푸시 후 Hosted GitHub Actions(`ci-global`, `ci-template-contracts`, `ci-security`, `pr-lint`) 및 Linux/WSL 전체 `contract-shards.py` PASS 관측, (2) GitHub 서버 측 `environment: release` 보호 규칙 활성화 증거 확보, (3) `Project-Template` 2차 브리프 동기화 및 `FND-0107`~`0110` 해소 확인.
- 관련 문서: [패키지 요약](./README.md), [1단계 전수 감사](./m0001-full-workspace-audit.md), [WS-AD-0002](../../../00.workspace/02.architecture/01.descriptions/0002-plugin-dev-and-delivery-workspace.md), [GDE-0003](../../../05.operations/01.guides/0003-qa-cicd-workflow.md), [GitHub Repository Surface](../../../../.github/repository-surface.md).
