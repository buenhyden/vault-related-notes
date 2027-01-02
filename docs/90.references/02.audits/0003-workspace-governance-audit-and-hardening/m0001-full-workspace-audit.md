---
title: "1단계 워크스페이스 66개 항목 및 18개 제약 전수 감사"
version: "1.0.0"
type: "reference/audit"
status: "published"
owner: "Technical Writer"
updated: "2027-01-01"
layer: "references"
artifact_id: "AUD-0003-m0001"
scope: {"subject": "Vault Related Notes reference evidence", "layer": "reference"}
---
# 1단계 워크스페이스 66개 항목 및 18개 제약 전수 감사

## 내용 계약

### 본문과 규칙

#### Scope

##### Subject

본 감사 기록(`AUD-0003-m0001`)은 `Project-Template` 기반 10개 저장소 통합 표준화(1단계)를 위해 `vault-related-notes` 파생 저장소(`main@c01266d`, 2026-12-31, Windows 11, Node `26.15.1`, Python `3.14.11`, 플러그인 `v0.9.2`)의 거버넌스·AI Agent·CI/CD·QA/TEST·개발/SDLC·정책·문서화 66개 점검 항목과 18개 제약 조건을 읽기 전용으로 전수 점검한 기준·관측 증거·결함 분류 및 공통/파생 분리 권고를 보존합니다. 타 9개 저장소 직접 점검과 파일 변경은 1단계 범위에서 제외했습니다.

##### Read Coverage

| Criterion | In-scope surface |
| --- | --- |
| 워크스페이스 공통 (01~02) | `docs/00.workspace/**`, `.agents/governance/**`, `.agents/knowledge/**`, `AGENTS.md`, `CLAUDE.md` |
| AI Agent (01~32) | `.agents/**`, `.claude/**`, `.codex/**`, `scripts/harness/**`, `scripts/lib/**`, `docs/01.requirements/0001-project-intake.md` |
| CI/CD (01~06) & QA/TEST (01~04) | `.github/workflows/**`, `.github/checks/**`, `.github/scripts/**`, `.pre-commit-config.yaml`, `package.json`, `tests/application/**`, `tests/template_contract/**` |
| 개발 및 SDLC (01~04) | `docs/00.workspace/03.process/**`, `docs/00.workspace/04.quality/**`, `docs/03.specs/**`, `scripts/validation/**` |
| 정책 (01~03) | `0002-data-handling.md`, `.gitleaks.toml`, `.github/dependabot.yml`, `0009-versioning.md`, `0001-standards.md` |
| 문서화 (01~15) & Constraints (01~18) | `docs/99.templates/registry.json`, `docs/99.templates/01.contracts/**`, `docs/99.templates/02.templates/**`, `docs/98.archive/**`, `.markdownlint-cli2.yaml`, `README.md`, `CONTRIBUTING.md`, `DESIGN.md` |

#### Findings

| Finding ID | Requirement | Evidence | Classification | Action | Owner | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FND-0001 | AI-01~03, AI-22~23 (크로스플랫폼 하네스 및 공유 메모리) | `memory-store.py`, `session-capture.py`, `session-analysis.py`, `native-request-brief.py`, `validate-handoff.py`, `parallel-dispatch.py`, `execution_resources.py`가 Linux POSIX(`O_NOFOLLOW`, `/proc/self/fd`, `getuid`, `systemd-run`, `bwrap`)에 종속되어 Windows에서 실패; `confined_open.py`·`windows_job.py` 미연결 | gap | `Project-Template` 공통 코어(`SPEC-0055`/`0059`)에서 핵심 가드·브리프·메모리의 Windows 네이티브 이식 및 Linux 전용 격리 폴백 명시 | Platform Engineer | Windows와 Linux에서 메모리·브리프·가드 계약 테스트 통과 |
| FND-0002 | AI-31, AI-18 (Antigravity 훅 CWD 및 fail-open) | `.agents/hooks.json`이 CWD=`.agents/`에서 `python3 scripts/harness/...`를 호출해 미존재 경로로 fail-open; `test_antigravity_hooks.py`가 오경로 고정 | conflict | `Project-Template` 2차 브리프에서 `hooks.json` 상대 경로·크로스플랫폼 런처 및 18역할 투영 표준화 | Platform Engineer | Antigravity 훅 실측 실행 및 `test_antigravity_hooks.py` 통과 |
| FND-0003 | AI-01~03, 공통-02 (`.workspace-memory/` 계약 불일치) | `shared-memory-contract.json`은 `.workspace-memory/{memory,sessions,analysis}.sqlite3` + `store_meta` 선언이나 `memory-store.py`는 `meta`만 생성, `session-capture.py`는 `.workspace-capture/` 하드코딩, `request_brief.py`가 `--provider antigravity` 거부 | conflict | `Project-Template` 공통 코어에서 DB 경로·스키마(`store_meta`)·3사 provider 허용 목록 단일화 | Platform Engineer | 메모리·세션·브리프 계약 및 회귀 테스트 0오류 |
| FND-0004 | AI-13, AI-04, QA-01, SDLC-03 (릴리스 게이트·Claude 권한·`wiki.ts` 사각) | `.claude/settings.json`에 `git tag`/`gh release`/`versioned-release.py` allow 및 `dev` deny 20건 잔존; `plugin-release.yml`에 `environment:` 부재; `triage-pr-review.mjs`에 `src/wiki.ts` 누락; `package.json` `test:unit`에 `wiki.unit.test.mjs` 누락 및 `src/wiki.ts` 커버리지 86.01% 마스킹 | gap | 2단계 파생 경화(`AUD-0003-m0002`)에서 즉시 수정하고 GitHub `environment: release` 서버 보호 설정 활성화 | Frontend Engineer / Infra DevOps | `npm run check`(`src/wiki.ts >= 90%`, `main.js >= 95%`), `delivery.py`, `runtime.py` 및 서버 보호 설정 확인 |
| FND-0005 | AI-04, AI-15, AI-18, AI-29~31 (Codex·Antigravity 안전 가드 공백) | Git delivery guard·시크릿 Read/Edit deny·파괴명령 차단이 Claude에만 존재; `runtime_contracts.py` 문자열 완전일치가 Codex `.codex/rules`/`config.toml` 및 Claude `.claude/rules`/sandbox 채택을 차단 | gap | `Project-Template` `SPEC-0055`에서 3사 동등 안전선 및 베이스라인+파생 확장 검증 구조 도입 | Security Engineer / Platform Engineer | 3사 공급자 가드 계약 및 회귀 테스트 통과 |
| FND-0006 | DOC-08, DOC-10 (문서 언어 역전 및 2단 외피 H6 포화) | 사람 대상 Stage 00/01/02/03 문서가 `en-first` 강제(104+건)된 반면 영문 문서 상단에 한글 물리 외피(`## 내용 계약 > ### 본문과 규칙`)가 붙어 182/322개(56.5%) 파일이 H6 한계 도달 | conflict | `Project-Template` `SPEC-0059`에서 `D2-A`(사람=한글, AI=영어) 및 2단 외피 폐지 반영 후 2차 브리프 동기화 | Governance Architect | `registry.json v11+` 계약 및 문서 언어 검증 통과 |
| FND-0007 | DOC-03, DOC-07, SDLC-04 (완료 Spec 34건 적체 및 `lifecycle: draft` 버그) | `docs/03.specs/0042`, `0045`~`0077` 34개 패키지(107파일, 7,864줄) 전원 완료 상태 미제거 적체; 36/36 완료 Task `lifecycle: "draft"` 고정; `archived_at`/`archive_reason` 스키마 미등록 | gap | 완료 Spec 34건은 `R2` 기준 2단계에서 즉시 은퇴; `lifecycle` 이중 상태·Stage 98 스키마 결함은 `Project-Template` 공통 코어에서 수정 | Governance Architect | `docs/03.specs/` 완료 적체 0건 및 `documents.py lifecycle` 0 diagnostics |
| FND-0008 | CI-04, CI-05, SDLC-04 (3파일 플러그인 CI의 218모듈 계약 테스트 과부하) | `ci-global.yml`이 일반 플러그인 PR에도 템플릿 개발용 `tests/template_contract/` 218개 모듈 전량을 필수 게이트로 실행; 로컬 `profiles.py`와 괴리 | gap | 2단계에서 `ci-template-contracts.yml` 경로 한정 워크플로우로 분리 | Infra DevOps | `delivery.py workflows`, `delivery.py metadata`, `test_ci_boundaries.py` 통과 |
| FND-0009 | AI-05, AI-09, AI-16, AI-17, AI-28 (`src/` 라우터·도메인 스킬·`REQ-0001` 누락) | `src/AGENTS.md` 및 Obsidian 도메인 스킬 0건; `0001-project-intake.md` L54 유령 역할 `"Delivery Lead"`, R9 allow-list 기록 및 자율성/HITL 기준 누락 | gap | 2단계에서 `src/{README,AGENTS,CLAUDE}.md`, 경로 규칙, Obsidian 도메인 스킬 4종, `REQ-0001` 보강 완료 | Frontend Engineer / Product Manager | `runtime.py skill-quality`, `doc-governance`, `documents.py contracts` 통과 |
| FND-0010 | AI-27, 공통-02 (공통 파일 내 파생 하드코딩 및 구문구 유출) | `VRN_PRIVATE_PATH`(`validation_env_support.py`), `LINTED`(`edit-check.py`), `MOVED_DESIGNS`(`policy_paths.py`), `CLAUDE.md` L22–28, Stage 00 README 5종의 Stage 02 구문구, `CONTRIBUTING.md`/`0002-data-handling.md` 템플릿 잔재 | conflict | 2단계에서 `.agents/config/project-binding.json`·`project-map.md` 오버레이 분리 및 현행 문서 최신화 | Platform Engineer / Technical Writer | `test_edit_check_hook`, `test_policy_relocation`, `doc-governance` 통과 |
| FND-0011 | POL-02 (Dependabot 쿨다운 vs High-Severity 보안 패치 정책 공백) | `.github/dependabot.yml` 7~14일 쿨다운과 테스트만 존재하고 근거 정책 문서 0건; `validation-env.lock`/`.pre-commit-config.yaml` 감시 및 PR `npm audit` 부재 | gap | `R1` 결정(`severity in {high, critical}` 0일 즉시 우회, `automerge: false`)을 `Project-Template` 2차 브리프 공통 정책·다중 생태계 체크에 반영 | Security Engineer / Infra DevOps | Stage 00 정책 등록 및 PR/야간 의존성 감사 확인 |
| FND-0012 | AI-10, AI-11, AI-14, AI-19, AI-20 (Eval·Stop 자가치유·Tracing·모델 라우팅) | `.agents/evaluations/` 0건(Trajectory/Red-team/CI Eval 부재), `Stop` 훅 자가치유 0%, OTel 추론 Tracing·실패→Eval 플라이휠 부재, 전 모델 클래스 `effort: high` 고정 | gap | `D1-A`·`R3` 결정에 따라 `Project-Template` `SPEC-0053`~`0060` 공통 코어 구현 후 2차 브리프로 동기화 | Governance Architect / Platform Engineer | Bounded Stop 훅(최대 2회·동일 해시 중단), 2단계 CI Eval, 계층화 모델 라우팅 검증 |

##### Evidence

1. **1단계 실측 기준선 인벤토리 (`main@c01266d`, 2026-12-31)**:
   - 제품 소스 `src/`: 3개 파일(`core.ts` 14.9KB, `wiki.ts` 12.2KB, `main.ts` 53.2KB, 총 80.3KB, 런타임 의존성 0).
   - 애플리케이션 테스트 `tests/application/`: 6개 테스트 + 1 하네스 + 2 픽스처; 당시 커버리지 `main.js` 라인 97.54%(브랜치 87.50%), `src/core.ts` 98.63%, `src/wiki.ts` **86.01%**(합산 마스킹).
   - 템플릿 계약 테스트 `tests/template_contract/`: 218개 Python 모듈.
   - Stage 00 + `.agents/governance/`: 25개 정책(450KB+), 586개 `R#` 규칙 중 370개(63.1%) 비강제(`manual` 156 + `none` 214), 216개(36.9%) 코드 강제.
   - Stage 03 `docs/03.specs/`: 34개 패키지(`0042`, `0045`~`0077`), 107개 파일, 7,864줄(34/34 `approved`, 36/36 Task `completed`, 36/36 `lifecycle: "draft"`).
   - Stage 99 `docs/99.templates/`: `registry.json` 25,752줄(58프로필, 22상태값, 12전이 그래프), 52템플릿, 16계약 JSON(미참조 레거시 3종).
   - AI Agent 표면: 정규 역할 18개, 공통 스킬 14개(저장소 특이 스킬 0개, 9/14가 `references/`/`assets/`/`scripts/` 미보유), Claude 18/18, Codex 18/18, Antigravity 1/18(`code-reviewer.md`).
2. **66개 항목 영역별 감사 요약**:
   - **워크스페이스 공통(01~02)**: `formatting-and-linting.md`(`.agents/` 오배치) vs `0001-standards.md` §3(`docs/00.workspace/` 오배치) 경계 혼재, Antigravity 네이티브 투영의 `.agents/` 혼재, 15+개 파일의 `dev`/템플릿 문구 잔재.
   - **AI Agent(01~32)**: Windows POSIX 하네스 7종 실패, `.workspace-memory` vs `.workspace-capture` 괴리, `request_brief.py` Antigravity 거부, Codex/Antigravity 안전 가드 0, Eval/Trajectory/Red-team/Tracing/Stop 자가치유/최소 컨텍스트 슬라이서/동시성 설정화 부재, `question_budget.py` 상태전이 미연결, 전 모델 클래스 `effort: high` 고정, `CLAUDE.md` 매 턴 ~30.6KB 고정 import.
   - **CI/CD(01~06) & QA/TEST(01~04)**: 매 PR 218모듈 계약 테스트 전량 실행, `test:unit`·`triage-pr-review.mjs`의 `src/wiki.ts` 누락, `npm run check` 임계값 검증 미통합, `shellcheck` SHA-256 미검증, `ci-security` 캐시 부재, `ty` 비-Python 무조건 실행, Nightly 보안/회귀 크론 및 PR `npm audit` 부재.
   - **개발/SDLC(01~04) & 정책(01~03)**: 경량 변경(Small Fix) 티어 부재, `Forecast` 사용률 0/36, 완료 Spec 34건 적체, `POL-02` Dependabot 쿨다운 정책 문서 0건, 5가지 파일명 패턴 및 ID 대소문자 혼재.
   - **문서화(01~15) & Constraints(01~18)**: 사람=한글/AI=영어 원칙 역전, `## 내용 계약 > ### 본문과 규칙` 2단 외피로 H6 포화(56.5%), 100% 동일 중복 템플릿 5건 + 93~98% 클론 8건, `data-model.template.md` Role Core 미채택, `postmortem`/`incident` 템플릿-문서 불일치, 거짓 녹색 검증기 4건(`WorkspaceDocsLinkDirectionTests` 빈 클래스, `docs_links.py` pseudo-link 사각, `docs_a02b.py` Archive 스킵, `test:unit` `wiki` 누락), `.workspace/**` 하위 잔존 번들(`20261210-05-...-v4.ko`) 및 `.venv/` 중복 방치.
3. **외부 조사 표준화 참고 기준**:
   - 공급자 네이티브: Anthropic Claude Code(`.claude/rules/*.md`, `isolation: worktree`, `sandbox`, Hooks), OpenAI Codex CLI(`.codex/rules/*.rules`, `config.toml` `sandbox_mode`/`[profiles]`/`[agents].max_threads`), Google Antigravity(`hooks.json` CWD, `PreInvocation`/`PostInvocation`/`Stop` `decision: "continue"`, `.agents/rules/*.md` `trigger: glob`).
   - AI Agent 거버넌스·평가: OWASP Top 10 for Agentic Applications(`ASI01`~`ASI10`), Anthropic *Building Effective Agents*, NIST AI RMF 리스크 계층형 HITL, Trajectory Evaluation & Living Golden Datasets & Agentic Red Teaming.
   - 공학·문서·보안 표준: Thoughtworks Spec-Anchored SDD, Google Testing Blog / Testing Trophy / Diff-Coverage Floor, GitHub Dependabot Version vs Security Update 우회 모델, Diátaxis / arc42 / MADR.

##### Conflicts and Gaps

- **공통 vs 파생 분리 기준(`D4-A`)**: Windows POSIX 하네스 이식, D16 메모리·세션·브리핑 통합, 3사 동등 안전선 및 `runtime_contracts.py` 확장, Bounded Stop 자가치유(`D1-A`), 2단계 CI Eval(`R3`), 문서 언어 `ko-first`/`en-first` 전환(`D2-A`) 및 2단 외피 폐지(`registry.json v11+`), Dependabot `R1` 공통 정책은 `Project-Template` 공통 코어(`SPEC-0053`~`0060`)가 소유하고, `vault-related-notes`는 2단계에서 저장소 특이 결함·CI 분리·Obsidian AI 바인딩·완료 Spec 34건 은퇴에 집중하기로 확정했습니다.
- **확정된 5대 의사결정(`D1-A`~`D4-A`, `R1`~`R3`)**: (1) Bounded Stop 자가치유(최대 2회·동일 실패 해시 중단·<=15s) + opt-in 포맷 (`D1-A`), (2) 사람 대상 문서 한글 기본 / AI 표면 순수 영문 (`D2-A`), (3) 독자 진화 저장소 계약 정렬 (`D3-A`), (4) 공통 코어 중복 발명 금지 및 2차 브리프 동기화 (`D4-A`), (5) `high`/`critical` 0일 보안 우회(`R1`)·완료 Spec 소급 번역 없이 `git-history-only` 은퇴(`R2`)·브랜치 모델 파라미터화 및 비례 검증(`R3`).

#### Actions

##### Owners

- **저장소 특이 즉시 시정(Frontend Engineer / Infra DevOps / Product Manager / Technical Writer)**: `FND-0004`, `FND-0007`(Spec 34건 은퇴), `FND-0008`, `FND-0009`, `FND-0010`은 2단계 파생 경화(`AUD-0003-m0002`, 브랜치 `feat/vrn-derived-hardening`)에서 즉시 구현 완료했습니다.
- **공통 코어 시정(Project-Template Governance Architect / Platform Engineer / Security Engineer)**: `FND-0001`, `FND-0002`, `FND-0003`, `FND-0005`, `FND-0006`, `FND-0007`(스키마/상태 통합), `FND-0011`, `FND-0012`는 `Project-Template` `SPEC-0053`~`0060` 2차 브리프로 배포 후 동기화 예정(결정일 2026-12-31, `D4-A` 합의에 따른 보류).

##### Acceptance Conditions

- 1단계 감사 자체는 66개 항목·18개 제약·외부 참고 자료·공통/파생 분리를 모두 `Project-Template`에 취합 전달하고 `D1-A`~`D4-A`·`R1`~`R3` 통합 기준을 확정함으로써 목적을 충족했습니다.
- 저장소 특이 시정 항목의 실행 증거와 미검증(NOT_RUN) 경계는 동반 기록 [m0002-derived-hardening-and-verification.md](./m0002-derived-hardening-and-verification.md)가 소유하며, 공통 코어 시정 항목은 2차 브리프 동기화 후 별도 검증을 거쳐 닫습니다.
- 관련 문서: [패키지 요약](./README.md), [2단계 경화 및 검증](./m0002-derived-hardening-and-verification.md), [Project Initialization Intake](../../../01.requirements/0001-project-intake.md), [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md).
