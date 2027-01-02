---
title: "4중 제로트러스트 재검사 및 2027-01-02 추가 불변 제약 감사"
version: "1.0.0"
type: "reference/audit"
status: "published"
owner: "Technical Writer"
updated: "2027-01-02"
layer: "references"
artifact_id: "AUD-0004-m0001"
scope: {"subject": "Vault Related Notes reference evidence", "layer": "reference"}
---
# 4중 제로트러스트 재검사 및 2027-01-02 추가 불변 제약 감사

## 내용 계약

### 본문과 규칙

#### Scope

##### Subject

본 감사 기록(`AUD-0004-m0001`)은 `vault-related-notes`(`feat/vrn-derived-hardening@2210070`, 2027-01-02)의 이전 작업 산출물(커밋 `62b3c3d`~`2210070`, `AUD-0003`)과 `Antigravity 2027.01 Full Verification & Master Edition`(원본 124개 항목 + 2027-01-02 추가 불변 제약 5건)을 제로 트러스트 4중 축([검사 1: 조사 무누락], [검사 2: 조사 무축약·무미흡·무충돌], [검사 3: 구현 무누락], [검사 4: 구현 무축약·무충돌·네이티브 언어 일치·실구동])으로 전수 대조한 결과입니다. 원격 푸시·보호 브랜치 변경 및 Hub Phase 2B 연동 선행 삭제는 본 감사 범위에 포함하지 않습니다.

##### Read Coverage

| Criterion | In-scope surface |
| --- | --- |
| 초기 진단 및 Git/Worktree 이력 | `git rev-parse`, `status`, `branch -a`, `worktree list`, `log -n 15` (`62b3c3d`..`2210070`), `git ls-files` 전체 827건 |
| 레거시 경로 및 금지 지침 파일 전수 스캔 | `.agent`, `.gemini`, `.cursor`, `.windsurf`, `.workspace/**`, `docs/02.architecture/`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md`, `.workspace-tmp/`, `.workspace-memory/`, `.workspace-sessions/`, `.agents/local/` |
| Phase 2A 네이티브 구현 산출물 검증 | `tsconfig.json`, `.oxlintrc.json`, `package.json`, `.gitattributes`, `.github/scripts/{verify-fast,check-diff-coverage,check-coverage-local,triage-pr-review}.mjs`, `tests/application/{plugin-contract,check-diff-coverage.unit,triage-pr-review.unit}.test.mjs`, `.agents/evaluations/vrn-obsidian-golden-{rubric,dataset}-1.0.0.json`, `.agents/config/project-binding.json` |
| 선행 감사 및 Hub 상태 대조 | [AUD-0003](../0003-workspace-governance-audit-and-hardening/README.md) (`m0001`~`m0003`), `herdr` Linux Hub (`wT:p1` `Project-Template` `SPEC-0060` 진행 상태) |

#### Findings

| Finding ID | Requirement | Evidence | Classification | Action | Owner | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FND-0301 | §1.1, 검사 2·4 (3대 설정 폴더 `.agents`/`.claude`/`.codex` & 2대 파일 `AGENTS.md`/`CLAUDE.md` 엄격 제한 및 `AUD-0003-m0003` 상충 교정) | 현재 디스크·Git에 `.agent/`, `.gemini/`, `.cursor/`, `.windsurf/`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md` 모두 `0`건으로 청정하나, 선행 `AUD-0003-m0003`(`FND-0204` ②·`FND-0210`·`FND-0214`)이 `GEMINI.md`·`.agent/` 허용을 권고해 2027-01-02 불변 제약과 정면 충돌하며 `verify:fast`에 금지 경로 종료 코드 `2` 차단이 없음 | conflict | `AUD-0004`로 `AUD-0003-m0003`의 `GEMINI.md`/`.agent/` 권고를 공식 철회·교정하고, `.github/scripts/verify-fast.mjs`에 금지 폴더·파일 탐지 시 종료 코드 `2` 반환 가드와 `plugin-contract.test.mjs` 음성 대조 테스트 즉시 추가 | Frontend Engineer / Governance Architect | 금지 폴더·파일 0건, `verify:fast` 음성 대조 프로브 exit `2` 통과 및 Hub에 교정 사실 전달 |
| FND-0302 | §1.2, 검사 1·2·3 (승인 최소화 고자율 `commit`/`push`/`pr`/`review`/`guarded-merge` 및 외부 조사 기반 3분류 보안·삭제 통제 미구현) | `.claude/settings.json`에 기본 Git allow와 `rm -rf`/`.env*`/`main` push deny가 있으나, 외부 보안 표준(OWASP Agentic ASI01~ASI10·NIST AI RMF·GitOps 최소 권한) 기반 3분류(`Auto-Allow` / `Require Approval` / `Hard Deny`), `Guarded Autonomous Merge` 4대 전제(`verify:fast` PASS + 독립 검수 `PASS` + CI PASS + 충돌 0건), 미추적 원본/임계치 초과(>10) 파일 삭제 및 가드레일 자기 약화 보류 가드 코드가 부재 | gap | Phase 2A+에서 Node 26 ESM `.github/scripts/guarded-merge-check.mjs` + 단위 테스트(`guarded-merge-check.unit.test.mjs`)로 3분류 분류기 및 4대 병합 게이트를 즉시 구현·검증하고, Hub Phase 2B에서 3사 공급자 훅 설정(`.claude`, `.codex`, `.agents/hooks.json`)과 통합 | Security Engineer / Frontend Engineer | 3분류 전 경계(시크릿·`rm -rf`·강제푸시·미추적 삭제·가드레일 변조·`.workspace-tmp` 예외·4대 병합 게이트) 단위 테스트 PASS |
| FND-0303 | §1.4, 검사 1·2·3 (요청사항의 주기적 `daily`/`weekly` 거버넌스·체계·규칙·스킬 전환 파이프라인 미구현) | `vault-related-notes`에 누적 `request-brief`·질문 구체화·리뷰 지적·훅 차단 로그를 주기적으로 분석해 0토큰 가드→유사 스킬 병합→조건부 규칙→거버넌스로 전환하고 30일 미발동 규칙을 가지치기하는 네이티브 배치 도구·스케줄·스킬(`request-codification-review`)이 부재 | gap | 저변경 빈도 3파일 플러그인 특성에 맞춰 기본 주기를 `weekly`(주 1회)로 권고(사용자 확인 요청)하고, Node 26 ESM `.github/scripts/request-codification-review.mjs` + 단위 테스트(`request-codification-review.unit.test.mjs`) + `npm run harness:codify`를 즉시 구현하며 Phase 2B에서 `request-codification-review` 스킬·주간 워크플로와 결합 | Platform Engineer / Frontend Engineer | `npm run harness:codify` 및 단위 테스트(반복 임계치 `>= 2`, 0토큰 우선, 기존 스킬 병합, 30일 미사용 탐지) PASS |
| FND-0304 | §0.1 검사 3·4, §1.3 (네이티브 TS/Node 구현 현황 vs 잔존 외래 Python/Bash 447파일) | Phase 2A 신규 산출물(`verify-fast.mjs`, `check-diff-coverage.mjs`, `plugin-contract.test.mjs`, `check-diff-coverage.unit.test.mjs`, `.oxlintrc.json`)은 100% TypeScript/Node 26 ESM이며 스텁/TODO 0건·독립 2차 `code-reviewer` `PASS` 확인. 단, 전체 827개 추적 파일 중 `Project-Template` 상속 `.py` 421건(`50.9%`)·`.sh` 26건(`3.1%`) 합계 447파일(`54.05%`), 구 `.workspace/**`(디스크 4파일), `docs/02.architecture/`(추적 3파일)가 Phase 2B 타이밍 가드 하에 잔존 | gap | Phase 2A+ 신규 도구 역시 100% Node 26 ESM으로 작성하고, Hub `SPEC-0060` 완료·Phase 2B `ts-node` 경량 검증기 및 Node 26 ESM `docs-upkeep`/`template-feedback` 어댑터 수령 즉시 447개 외래 파일·구 `.workspace/**`·`docs/02.architecture/`·12개 불필요 역할·10개 불필요 스킬을 원자적으로 제거 | Platform Engineer / Frontend Engineer | Phase 2B 완료 후 외래 `.py`/`.sh` 0건, 구 `.workspace/**`·`docs/02.architecture/` 0건, `verify:fast` 단독 통과 |
| FND-0305 | §1.5, §3.1, 검사 3 (2027.01.01 최신 모델 라인업·3대 폴더·8필드 `tasks.md`·8키 Header/6상태 문서·한글 정책 Phase 2B 동기화 대기) | `test_provider_neutral_boundary.py`의 과거 모델 `"gpt-5.6-sol"`, `.claude`/`.codex` 전 계층 `high` 고정 및 `gpt-6.1-terra` 누락, `.workspace-tmp`/`.workspace-memory`/`.workspace-sessions` 3폴더 미구축, `interaction-policy.json` 5문항 상한, `docs/00.workspace/` 영문 20/22건 및 `docs/99.templates` 2단 외피가 Hub Phase 2B 공통 배포 대기 중 | gap | `.agents/config/project-binding.json`에 `workspace-profile.yaml` §3.1 규격(`agent_layout_constraints`, `autonomy_policy`, `periodic_request_codification`)을 사전 동기화하고, Hub `common-standard-directive` 수령 즉시 3단계 원자 전환 수행 | Governance Architect (`Project-Template`) / Frontend Engineer | 구형 모델 0건, 3폴더·무제한 질문·8필드 `tasks.md`·한글/영문 언어 분리·`docs-upkeep` 전파 실행 통과 |
| FND-0306 | §0.2, §1.5 (Hub `wT:p1` 실시간 상태 및 `2027-01-02` 불변 제약 역동기화 필요) | `herdr` Linux Hub 조회 결과, 서버 재기동 후 Hub 세션은 `pane_id: wT:p1`으로 동작 중이며 `SPEC-0053`~`0059` 완료 후 마지막 `SPEC-0060`을 마감 중이나, Linux Hub 호스트의 외부 스테이징 패킷 부재로 2027-01-02 신규 제약(3폴더·2파일 엄격 제한, 고자율 병합, 주기적 요청 전환)이 Hub 공통 배포에 아직 반영되지 않았을 위험 존재 | unverified | 본 `AUD-0004` 4중 재검사 요약 패킷(`packet_id`, `idempotency_key` 포함 UTF-8 무-BOM)을 `herdr` CLI로 Linux Hub `wT:p1`에 직접 전달하고 `herdr agent read wT:p1`로 수신 ACK 확인 | Infra DevOps / Governance Architect | `wT:p1` 수신 ACK 확인 및 Phase 2B 공통 배포에 2027-01-02 신규 3대 불변 제약 포함 |
| FND-0307 | §0.1 검사 4, QA-03 (로컬 검증 완료 vs Hosted CI·Linux `contract-shards.py` 미관측 유지) | `npm run verify:fast`(`881ms`), `npm run test:contract`(`16/16`), `npm run check`(`110/110`; `main.js` 97.59%, `src/wiki.ts` 100.00%, `src/core.ts` 99.08%), `npm run audit:high`(0건), `transitions.py --base main`(13커밋 0 diag), 독립 2차 `code-reviewer` `PASS` 확인. 단, 원격 Hosted Actions 및 Linux/WSL 전체 `contract-shards.py`는 미실행(`NOT_RUN`) | unverified | PR 푸시 후 Hosted GitHub Actions(`ci-global`, `ci-security`, `ci-template-contracts`, `labeler`, `pr-lint`) 및 Phase 2B 전환 완료 시 최종 통합 검증 관측 | Infra DevOps / QA Inspector | Hosted 필수 체크 전원 PASS 및 Phase 2B 최종 독립 검수 `PASS` |

##### Evidence

1. **4중 제로트러스트 재검사 요약표 (`feat/vrn-derived-hardening@2210070`, 2027-01-02)**:
   - **검사 1 (조사 무누락)**: 원본 124개 항목(`AUD-0003-m0001`~`m0003`) + 2027-01-02 신규 5대 불변 제약(§1.1~§1.5, §3.1~§3.2) 전수 대조 완료 (`FND-0301`~`FND-0307`).
   - **검사 2 (조사 무축약·무미흡·무충돌)**: 선행 `AUD-0003-m0003`의 `GEMINI.md`/`.agent/` 허용 권고 충돌을 적발·공식 교정(`FND-0301`), 외부 보안 표준 기반 3분류 고자율/보안/삭제 매트릭스 구체화(`FND-0302`), 주기적 요청 전환(`weekly`) 설계 구체화(`FND-0303`).
   - **검사 3 (구현 무누락)**: Phase 2A 3커밋(`46954a6`, `454b999`, `2210070`) 구현 완료 확인 + Phase 2A+ 3종 네이티브 Node 26 ESM 도구(금지 경로 exit-2 가드, `guarded-merge-check.mjs`, `request-codification-review.mjs`) 즉시 추가 구현 계획 확정 + Phase 2B 공통 코어 대기 항목 분리 명시.
   - **검사 4 (구현 무축약·네이티브 일치·실구동)**: 금지 레거시 `.agent`/`.gemini`/`.cursor`/`.windsurf`/`GEMINI.md`/`AGENTS.override.md`/`CLAUDE.local.md`/`CODEX.md` 전수 `0`건 실측, Phase 2A 전 도구 100% Node 26 ESM·스텁 0건·`verify:fast` `881ms`·`test:contract` `16/16`·`check` `110/110`·`audit:high` `0`건·독립 2차 `code-reviewer` `PASS` 실측.
2. **외부 조사 기반 3분류 고자율·보안·삭제 작업 매트릭스 (OWASP Agentic Top 10 `ASI01`~`ASI10` · NIST AI RMF · GitOps 최소 권한)**:
   - **`Auto-Allow` (무승인 자율 실행)**: 파일 탐색/생성/수정, 네이티브 포매팅·린트·빌드·테스트(`verify:fast`, `test:contract`, `check`, `audit:high`), 피처 브랜치 및 `git worktree` 운용, `git commit`, 비강제 `git push`, `gh pr create`/`edit`, 문서·코드·테스트 `review`, 4대 전제(`verify:fast` PASS + 독립 검수 `PASS` + CI PASS + 충돌 0) 충족 시 `Guarded Autonomous Merge`(`gh pr merge`), 종료 시 `.workspace-tmp/` 파일·폴더 자동 삭제, `request-brief`/`tasks.md` `Allowed Touch Paths` 내 Git 추적 리팩터링 `git rm`.
   - **`Require Approval` (훅 실행 보류 `Hold` + 사용자 명시적 승인 필수)**: Git 미추적 복구 불가 원본 파일 삭제, 선언된 작업 범위 외 또는 단일 Task 임계치(>10개) 초과 비임시 파일 일괄 삭제, 원격 비보호 브랜치·릴리스 태그 삭제(`git tag`/`gh release`/`git push -d`), `Approval Boundaries` R12 파괴적 로컬·리포 변경(일반 작업 브랜치 `git reset --hard`, `git clean`, `git remote` 변경, `gh repo edit`), 보안 정책·차단 훅·`deny` 목록·인증/인가 자체 약화(Guardrail Self-Modification), 프로덕션/외부 시스템 비가역 변경.
   - **`Hard Deny` (즉시 거부 — 승인으로도 우회 불가, exit code `2`)**: `.env`/`.env.*`(`.env.example`/`.env.template` 제외)·`secrets/**`·`*.pem`·`*.key`·`*credentials*`·홈 자격증명(`.ssh`/`.aws`/`.config/gh/hosts.yml`/`.codex/auth.json`) 읽기·출력·커밋·전송, 파괴적 `rm -rf`/`Remove-Item -Recurse -Force`(`/`·`.`·`*`·워크트리 외부·`.git/**`), `git push --force`/`+refspec`/`--all`/`--mirror`/`--no-verify`, `git commit --no-verify`, 보호 브랜치 `main`/`dev` 직접 푸시·삭제·`gh pr merge --admin`·보호 브랜치 대상 `git reset --hard`, 백업 없는 DB `DROP`/`TRUNCATE`.
3. **레거시·런타임 실측치 (`2210070`)**: 총 추적 `827`파일 중 `.ts` 3, `.mjs` 15 vs 외래 `.py` 421(`50.9%`), `.sh` 26(`3.1%`); `.agent`/`GEMINI.md` 등 8종 금지 경로 모두 `disk=False tracked=0`; 구 `.workspace/**` `disk=True`(4파일), `docs/02.architecture/` `tracked=3`.

##### Conflicts and Gaps

- **`AUD-0003-m0003` vs 2027-01-02 불변 제약 교정**: `AUD-0003-m0003`은 `2027-01-01` 지시 기준으로 `GEMINI.md`·`.agent/` 채택을 권고했으나, 본 `AUD-0004`에서 2027-01-02 §1.1 확정 기준(`.agents`/`.claude`/`.codex` 3폴더 및 `AGENTS.md`/`CLAUDE.md` 2파일 엄격 제한, `.agent/`·`GEMINI.md` 영구 금지)으로 공식 대체합니다.
- **사용자 확인 필요 선호 항목 1건**: `periodic_request_codification.cadence`는 3파일 저변경 플러그인 특성상 `weekly`(주 1회)를 기본 설정으로 구현하며, `daily`(일 1회) 전환 선호 여부를 최종 보고에서 사용자에게 확인합니다.

#### Actions

##### Owners

- **Frontend Engineer / Security Engineer (`vault-related-notes`)**: Phase 2A+에서 `verify-fast.mjs` 금지 레거시 exit-2 가드, `guarded-merge-check.mjs`, `request-codification-review.mjs`, 단위/계약 테스트 및 `project-binding.json` §3.1 메타데이터를 100% Node 26 ESM으로 즉시 구현·검증·독립 검수(`PASS`) 후 커밋합니다.
- **Technical Writer / Infra DevOps (`vault-related-notes`)**: 본 `AUD-0004` 발행 후 `herdr` CLI로 Linux Hub `wT:p1`에 4중 재검사 및 `2027-01-02` 3대 불변 제약 교정 패킷을 전송하고 수신 ACK 확인 직후 `.workspace-tmp/`를 완전 삭제합니다.
- **Governance Architect (`Project-Template` Hub `wT:p1`)**: `SPEC-0060` 마무리 및 Phase 2B `common-standard-directive` 전파 시 2027-01-02 3폴더·2파일 엄격 제한, 고자율 병합 게이트, 주기적 요청 전환기, `ts-node` 경량 검증기 및 Node 26 ESM `docs-upkeep`/`template-feedback` 어댑터를 포함해 회신합니다.

##### Acceptance Conditions

- **1단계 (`AUD-0004` 발행)**: `documents.py contracts`, `cross-links`, `lifecycle`, `workspace.py paths`, `path-portability`, `readiness.py doc-readiness`, `markdownlint-cli2`, `transitions.py --base main` 전부 exit 0으로 통과합니다.
- **2단계 (Phase 2A+ 네이티브 구현 및 독립 검수)**: `npm run verify:fast`(금지 경로 exit-2 음성 대조 포함), `npm run test:contract`, `npm run check`, `npm run harness:codify`, `npm run harness:guard` 통과 및 독립 `code-reviewer` `PASS`를 확인합니다.
- **3단계 (`herdr` 전달 및 임시 폴더 완전 삭제)**: `wT:p1` 전달·ACK 확인 후 `.workspace-tmp/` 파일과 디렉터리 자체가 완전히 삭제되고 `git status --short --untracked-files=all`이 빈 상태를 유지합니다.
- 관련 문서: [AUD-0004 패키지 요약](./README.md), [AUD-0003](../0003-workspace-governance-audit-and-hardening/README.md), [Project Binding](../../../../.agents/config/project-binding.json), [GDE-0003](../../../05.operations/01.guides/0003-qa-cicd-workflow.md).
