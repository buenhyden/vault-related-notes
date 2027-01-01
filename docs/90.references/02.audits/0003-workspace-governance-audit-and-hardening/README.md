---
title: "워크스페이스 거버넌스 전수 감사 및 파생 저장소 경화"
version: "0.2.0"
type: "reference/audit-pack"
status: "in-review"
owner: "Technical Writer"
updated: "2027-01-01"
layer: "references"
artifact_id: "AUD-0003"
scope: {"subject": "Vault Related Notes reference evidence", "layer": "reference"}
---
# 워크스페이스 거버넌스 전수 감사 및 파생 저장소 경화

## 내용 계약

### 본문과 규칙

#### Overview

##### Question and Sources

- **감사 질문**: 파생 Obsidian 데스크톱 플러그인 저장소 `vault-related-notes`(`workspace_mode: "derived"`, `main` 단일 브랜치, Windows 11)의 워크스페이스 공통·AI Agent·CI/CD·QA/TEST·개발/SDLC·정책·문서화 66개 점검 항목과 18개 제약 조건을 전수 점검하고, `Project-Template` 10개 저장소 통합 확정 기준(`D1-A`~`D4-A`, `R1`~`R3`)에 따라 공통 표준과 저장소 특이 범위를 분리한 뒤 `vault-related-notes` 특이 경화·결함 수정·완료 Spec 은퇴 결과를 검증할 수 있는가?
- **대상 출처 및 기준 리비전**:
  - 1단계 전수 감사 기준 커밋: `main` (`c01266d`, 2026-12-31, 읽기 전용 점검)
  - 2단계 파생 경화 반영 브랜치: `feat/vrn-derived-hardening` (`62b3c3d` → `8796e1e` → `b5807d9` → `e808280` → `18b47da` → `18ca582`, 2026-12-31)
  - 3단계 2027.01 Full Edition 네이티브 언어·슬림화·하네스 전수 델타 감사 기준 커밋: `feat/vrn-derived-hardening` (`4be0eef`, 2027-01-01, Spoke 모드 읽기 전용 실측)
- **수집 방법**: 저장소 전체 파일·스크립트·워크플로우·계약 테스트·문서 레지스트리 직접 실측(정적 읽기 및 `npm run check`·`ruff`·`yamllint`·`markdownlint-cli2`·`documents.py`·`runtime.py`·`delivery.py`·`readiness.py`·`transitions.py`·`unittest`·`pre-commit`/`commit-msg` 실행 관측)과 외부 표준(OWASP Agentic Top 10, NIST AI RMF, Claude/Codex/Antigravity 공식 문서, Spec-Anchored SDD, Testing Trophy, Diátaxis/arc42/MADR, GitHub Dependabot 공식 문서) 교차 비교.

#### Scope

- **감사 범위**: `vault-related-notes` 단일 저장소의 전 표면(`src/`, `tests/`, `.agents/`, `.claude/`, `.codex/`, `.github/`, `scripts/`, `docs/00.workspace/`~`docs/99.templates/`, 루트 설정·문서 및 로컬 `.workspace/**`·`.workspace-capture/`·`.venv/` 상태).
- **제외 범위**: 동일 호스트(`192.168.0.22`) 타 5개 저장소 및 원격 Linux 호스트(`192.168.0.13`: `Project-Template`, `hy-home.k8s`, `hy-home.docker`, `hy-home.llm-wiki`) 직접 수정, `Project-Template` 2차 브리프(`SPEC-0053`~`0060`) 공통 코어 중복 구현, 원격 GitHub 서버 설정 변경 및 보호 브랜치(`main`) 직접 푸시.
- **권한 경계**: 이 Stage 90 패키지는 비권위(non-authoritative) 감사 증거 기록이며, 정책 변경·구현 승인·릴리스 인가를 대체하지 않습니다.

#### Findings

##### Facts and Interpretation

- **관측 사실(1단계 전수 감사)**: 3개 제품 소스(`src/core.ts`, `src/wiki.ts`, `src/main.ts`, 80.3KB) 대비 거버넌스·계약 표면(Stage 00+`.agents` 25정책 586규칙 중 63.1% 비강제, 완료 Spec 34건 100% 미제거 적체, 218개 계약 테스트 모듈의 매 PR 전량 실행, `registry.json` 25,752줄)이 과밀했고, `src/wiki.ts`의 `test:unit`/PR 고위험 트리아지 누락·Windows POSIX 하네스 실패·Antigravity `hooks.json` CWD 버그·`REQ-0001` R9 기록 누락·유령 역할 `"Delivery Lead"` 등 P0 10건이 확인되었습니다.
- **관측 사실(2단계 파생 경화)**: `D1-A`~`D4-A`·`R1`~`R3` 확정 기준에 따라 저장소 특이 범위 6개 커밋을 구현·검증하여 `src/wiki.ts` 라인 커버리지 `86.01% → 100.00%`, `main.js` `97.54%`(floor 95%), `src/core.ts` `98.63%`(threshold 90%), `ci-template-contracts.yml` 경로 분리, `plugin-release.yml` `environment: release` 선언, `.claude/settings.json` `dev`/템플릿 잔재 제거 및 `git tag`/`gh release` `ask` 전환, `src/` 폴더 라우터·경로 스코프 규칙·Obsidian 도메인 스킬 4종(공급자 투영 8건)·`.agents/config/project-binding.json` 오버레이 분리·완료 Spec 34건 은퇴·로컬 중복 환경 정리를 완료했습니다.
- **관측 사실(3단계 2027.01 Full Edition 델타 감사)**: 전체 819개 추적 파일 중 제품 코드는 `src/` `.ts` 3파일(`0.37%`)·`tests/application/` 10파일인 반면, 외래 Python(`.py` 421건, `51.4%`)과 Bash(`.sh` 26건, `3.2%`), 18역할·18스킬·`tests/template_contract/` 247파일이 잔존하며, 3대 폴더(`.workspace-tmp`/`.workspace-memory`/`.workspace-sessions`) 미구축, `interaction-policy.json` 5문항 제한·`RETIRED_ROOTS`의 `GEMINI.md`/`.agent` 차단·`provider-support.md` `.claude/rules` 불일치·`docs/02.architecture/` 잔존·`test_provider_neutral_boundary.py` 과거 모델 `gpt-5.6-sol` 등 24건(`FND-0201`~`FND-0224`)의 격차·상충 및 Zero-Bloat 프루닝 대상을 확정했습니다.
- **해석 및 후속 과제**: 파생 저장소의 즉각적 테스트 사각·CI 과부하·권한 과잉·문서 적체는 2단계에서 해소되었으나, 2027.01 Full Edition의 전 계층 TypeScript/Node 26 ESM 네이티브 전환·Zero-Bloat 프루닝·3대 폴더·2027.01.01 4계층 모델×Effort·`docs/02.architecture/` 폐지·8필드 Header/6상태 Lifecycle 전환은 `Project-Template` Hub(`192.168.0.13`)와 `herdr` 패킷으로 정렬한 뒤 일괄 실행해야 합니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [m0001-full-workspace-audit.md](./m0001-full-workspace-audit.md) | 1단계 66개 항목·18개 제약 전수 감사 결과, P0 Top 10, 공통 vs 파생 분리 및 외부 표준 조사 기록 |
| [m0002-derived-hardening-and-verification.md](./m0002-derived-hardening-and-verification.md) | 2단계 파생 저장소 경화 구현(6커밋), 검증 결과 매트릭스(PASS/NOT_RUN), 잔여 사항 및 Project-Template 제안 4건 |
| [m0003-antigravity-2027-01-full-edition-delta-audit.md](./m0003-antigravity-2027-01-full-edition-delta-audit.md) | 3단계 Antigravity 2027.01 Full Edition 124개 항목·18개 제약 전수 델타 감사, 네이티브 스택·외래 런타임·Zero-Bloat 프루닝 목록 및 Hub 전달 패킷 근거 |

#### Verification

##### Limitations

- **Windows 샌드박스 MSYS2 제약**: Windows AppContainer 샌드박스에서 Git Bash(`bash.exe`)가 `NtCreateDirectoryObject 0xC0000022`로 차단되어 `test_plugin_release.py`와 `test_ci_boundaries.py` 내 Bash 서브프로세스 케이스 및 Linux/WSL 전용 `scripts/qa/contract-shards.py` 전체 실행은 `NOT_RUN`으로 남았습니다.
- **원격 Hosted 환경 미관측**: 모든 커밋은 로컬 `feat/vrn-derived-hardening` 브랜치에 있으며 원격 push·PR 생성·Hosted GitHub Actions 실행 및 GitHub `Settings → Environments → release` 서버 보호 규칙 활성화는 아직 관측되지 않았습니다(`NOT_RUN`).
- **공통 코어 보류 범위**: `D4-A` 결정에 따라 `Project-Template` `SPEC-0053`~`0060` 공통 코어 변경은 본 저장소에서 중복 발명하지 않았습니다.

##### Consumers

- [Project Initialization Intake (`REQ-0001`)](../../../01.requirements/0001-project-intake.md): R9 allow-list 축소, 유령 역할 수정, Agent Autonomy & HITL 기준 반영의 감사 근거.
- [Plugin Development and Delivery Workspace (`WS-AD-0002`)](../../../00.workspace/02.architecture/01.descriptions/0002-plugin-dev-and-delivery-workspace.md) 및 [QA 및 CI/CD 운영 가이드 (`GDE-0003`)](../../../05.operations/01.guides/0003-qa-cicd-workflow.md): 7종 워크플로우 분리, 커버리지 바닥값, `environment: release` 반영의 증거 기록.
- `Project-Template` 10개 저장소 통합 2차 브리프(`SPEC-0053`~`0060`): 공통 코어 결함·오버레이 표준화 입력 근거.

#### Related Documents

- [Audits Index](../README.md)
- [References Hub](../../README.md)
- [Workspace Governance](../../../00.workspace/README.md)
- [Project Initialization Intake (`REQ-0001`)](../../../01.requirements/0001-project-intake.md)
- [Plugin Development and Delivery Workspace (`WS-AD-0002`)](../../../00.workspace/02.architecture/01.descriptions/0002-plugin-dev-and-delivery-workspace.md)
- [QA 및 CI/CD 운영 가이드 (`GDE-0003`)](../../../05.operations/01.guides/0003-qa-cicd-workflow.md)
- [GitHub Repository Surface](../../../../.github/repository-surface.md)
