---
title: "2027.01 4중 제로트러스트 재검사 및 고자율·3폴더·주기적 전환 감사"
version: "0.2.0"
type: "reference/audit-pack"
status: "in-review"
owner: "Technical Writer"
updated: "2027-01-02"
layer: "references"
artifact_id: "AUD-0004"
scope: {"subject": "Vault Related Notes reference evidence", "layer": "reference"}
---
# 2027.01 4중 제로트러스트 재검사 및 고자율·3폴더·주기적 전환 감사

## 내용 계약

### 본문과 규칙

#### Overview

##### Question and Sources

- **감사 질문**: 파생 Obsidian 데스크톱 플러그인 저장소 `vault-related-notes`(`feat/vrn-derived-hardening@2210070`, `workspace_mode: "derived"`, Windows 11, Node `26.15.1`, TypeScript `7.1.2`)의 이전 1~2A단계 산출물(`62b3c3d`~`2210070`, `AUD-0003`)과 `Antigravity 2027.01 Full Verification & Master Edition`(원본 124개 항목 + 2027-01-02 추가 확정 5대 불변 제약)을 제로 트러스트 4중 축(조사 무누락 / 조사 무축약·무충돌 / 구현 무누락 / 구현 무축약·네이티브 일치·실구동)으로 재검사했을 때 누락·상충·레거시 잔존·외래 런타임 및 즉시/Phase 2B 보완 범위는 무엇인가?
- **대상 출처 및 기준 리비전**:
  - 재검사 기준 커밋: `feat/vrn-derived-hardening` (`2210070`, 2027-01-02, `main@c01266d` 대비 13커밋 선행, 워킹트리 클린)
  - 선행 발행 감사 근거: [AUD-0003](../0003-workspace-governance-audit-and-hardening/README.md) (`v1.0.0`, `published`)
- **수집 방법**: `git rev-parse`/`status`/`branch`/`worktree`/`log`·전체 추적 파일(`827`건) 및 레거시 경로(`.agent`, `.gemini`, `.cursor`, `.windsurf`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md`, `.workspace/**`, `docs/02.architecture/`) 직접 실측, `herdr` CLI를 통한 Linux Hub(`Project-Template`, `wT:p1` `SPEC-0060` 진행 중) 라이브 상태 조회, 외부 보안·에이전트 표준(OWASP Top 10 for Agentic Applications, NIST AI RMF, GitOps/SLSA 최소 권한 모델) 교차 비교.

#### Scope

- **감사 범위**: `vault-related-notes` 단일 저장소 전체 표면(`src/`, `tests/`, `.agents/`, `.claude/`, `.codex/`, `.github/`, `scripts/`, `docs/`, 루트 설정 및 비추적 로컬 상태)과 이전 `AUD-0003` 권고안의 현행 2027-01-02 기준 정합성 재검증.
- **제외 범위**: 원격 `origin` 푸시·`main` 직접 변경, 타 9개 저장소 직접 편집, Hub Phase 2B(`SPEC-0060` 완료 후 `common-standard-directive` 배포)에 연동된 공통 검증기·447개 외래 파일 선행 삭제, 외부 스테이징 파일의 Git 저장소 복사(0건 유지).
- **권한 경계**: 본 Stage 90 패키지는 비권위 감사 증거 기록이며, 정책 개정이나 보호 작업 승인을 대체하지 않습니다.

#### Findings

##### Facts and Interpretation

- **4중 재검사 핵심 관측**:
  - **[검사 1·2 — 조사 무누락·무축약·상충 교정]**: 선행 `AUD-0003-m0003`(`FND-0204` ②·`FND-0210`·`FND-0214`)의 `GEMINI.md`·`.agent/` 허용 권고가 2027-01-02 추가 불변 제약(3대 폴더 `.agents`/`.claude`/`.codex` 한정, 2대 파일 `AGENTS.md`/`CLAUDE.md` 한정, `.agent/`·`GEMINI.md` 영구 금지)과 정면 충돌함을 적발해 즉시 교정했습니다. 또한 외부 조사 기반 3분류 고자율/보안/삭제 매트릭스(`Auto-Allow` / `Require Approval` / `Hard Deny`), `Guarded Autonomous Merge` 4대 전제, 주기적(`weekly` 권고) 요청→거버넌스/스킬 전환 파이프라인, `herdr` 멱등성 패킷 규약 4개 신규 축을 무누락 보강했습니다.
  - **[검사 3·4 — 구현 무누락·네이티브 일치·레거시 실측]**: 금지 레거시 `.agent/`, `.gemini/`, `.cursor/`, `.windsurf/`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md`는 디스크·Git 모두 `0`건으로 청정하며, Phase 2A 3커밋(`46954a6`~`2210070`)으로 증분 `tsc`, `.oxlintrc.json` 4종 음성 대조, `verify:fast`(`881ms`), `test:contract`(`16/16`), PR Diff 커버리지, PR `npm audit --audit-level=high`(0건), 20개 골든 평가 픽스처가 100% Node 26 ESM으로 실구동 검증되었습니다. 반면 구 `.workspace/**`(디스크 4파일), `docs/02.architecture/`(추적 3파일), 외래 `.py` 421건·`.sh` 26건(827파일 중 54.05%), 3대 폴더(`.workspace-tmp`/`.workspace-memory`/`.workspace-sessions`), 2027.01.01 4계층 모델 라우팅, `docs-upkeep`/`template-feedback` Node ESM 어댑터는 Phase 2B 전환 대기 상태입니다.
- **해석 및 즉시 조치**: 본 저장소에서는 Phase 2A+로 ① `verify:fast` 내 금지 레거시 폴더·파일 종료 코드 `2` 차단 가드, ② Node 26 ESM 3분류 고자율·보안·삭제 및 `Guarded Autonomous Merge` 검증기(`guarded-merge-check.mjs`), ③ Node 26 ESM `weekly` 주기적 요청→거버넌스/스킬 전환 분석기(`request-codification-review.mjs`)를 즉시 네이티브 구현하고, `AUD-0004` 기반 4중 재검사 패킷을 `Project-Template` Hub(`wT:p1`)로 직접 전달해 Phase 2B 공통 표준과 정합화합니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [m0001-four-layer-reverification-and-new-mandates.md](./m0001-four-layer-reverification-and-new-mandates.md) | 4중 제로트러스트 재검사(검사 1~4) 매트릭스, `AUD-0003` 상충 교정, 외부 조사 3분류 고자율/보안 매트릭스, 주기적 전환 설계 및 Phase 2A+/2B 분담 근거 |

#### Verification

##### Limitations

- **Hub Phase 2B 타이밍 가드**: `Project-Template` Hub(`wT:p1`)가 마지막 공통 Spec(`SPEC-0060`)을 마무리 중이며, Linux Hub 호스트에 외부 스테이징 패킷이 부재해 2027-01-02 신규 불변 제약을 아직 수신하지 못했으므로 본 Spoke 패킷으로 해당 변경분을 즉시 동기화합니다.
- **원격 Hosted CI 및 Linux `contract-shards.py`**: 로컬 브랜치 미푸시 및 Windows 샌드박스 MSYS2 제약으로 원격 Hosted Actions 및 전체 샤드 테스트는 계속 `NOT_RUN`으로 유지합니다.

##### Consumers

- [AUD-0003](../0003-workspace-governance-audit-and-hardening/README.md): 선행 감사의 `GEMINI.md`/`.agent/` 권고를 본 패키지가 2027-01-02 3폴더·2파일 제약으로 공식 교정.
- [Project Binding Overlay](../../../../.agents/config/project-binding.json): `agent_layout_constraints`, `autonomy_policy`, `periodic_request_codification` 메타데이터 및 Phase 2B 전환 계약 근거.
- `Project-Template` Hub (Linux Hub 호스트, `wT:p1`): Phase 2B `common-standard-directive`에 2027-01-02 신규 불변 제약(3폴더·2파일, 고자율 병합, 주기적 전환) 반영 입력.

#### Related Documents

- [Audits Index](../README.md)
- [AUD-0003 Workspace Governance Audit](../0003-workspace-governance-audit-and-hardening/README.md)
- [References Hub](../../README.md)
- [QA 및 CI/CD 운영 가이드 (`GDE-0003`)](../../../05.operations/01.guides/0003-qa-cicd-workflow.md)
- [Approval Boundaries](../../../00.workspace/04.quality/0001-approval-boundaries.md)
