---
title: "워크스페이스 제어 평면 아키텍처"
version: "2.0.0"
type: "workspace/architecture"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "WS-AD-0001"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 워크스페이스 제어 평면 아키텍처 (`WS-AD-0001`)

## 1. 목적 및 구조

`Vault Related Notes`의 제어 평면은 **인간 정책 계층(`docs/00.workspace/`, 한글)**과 **AI 실행 하네스 계층(`.agents/` + `.claude/` + `.codex/`, 영어)**을 명확히 분리하고, 모든 자동화를 **100% Node 26 ESM** 단일 런타임으로 통합합니다.

- **전역 프로파일**: [workspace-profile.yaml](../../../../workspace-profile.yaml) (`schema_version: 2027.01.3`, `role_purpose: plugin-extension`).
- **하네스 런타임**: `.github/scripts/hook-runtime.mjs`(Antigravity·Claude·Codex 공용 Windows 네이티브 훅), `verify-fast.mjs`(<5초 루프 + 2B-R1 종료 코드 `2`), `validate-workspace.mjs`(문서·링크·언어·원자 Task·모델 검증), `guarded-merge-check.mjs`(3분류 자율/보안/삭제 및 4대 병합 게이트), `secret-scan.mjs`(fail-closed 허용목록), `evaluator-gate.mjs`(`anti_tamper`), `clean-workspace-tmp.mjs`, `request-codification-review.mjs`(주간 코드화).
- **슬림 6역할 및 오버레이**: `.agents/roles/` 6역할(`frontend-engineer`, `code-reviewer`, `qa-inspector`, `security-engineer`, `infra-devops`, `researcher`), 공통 스킬 6종(`.agents/skills/`), Obsidian 전용 4종 스킬·규칙·20개 골든 평가(`.agents/local/`).

## 2. 3폴더 런타임 경계

| 디렉터리 | 추적 여부 | 역할 및 수명 |
| --- | --- | --- |
| `.workspace-tmp/` | 비추적 | 대용량 출력 오프로딩·`herdr` 패킷 임시 저장; `Stop` 및 작업 종료 시 파일과 폴더 자체를 완전 삭제(`clean-workspace-tmp.mjs`) |
| `.workspace-memory/` | 비추적 | 공유 메모리 SSOT(`shared/`, `captures/`, `diagnostics/`, `handoffs/`, `facts/`) |
| `.workspace-sessions/` | 비추적 | 세션별 무제한 요청 브리프(`briefs/RB-YYYYMMDD-SEQ.md`), 락(`locks/`), OpenTelemetry 트레이스(`otel-trace.jsonl`), 유한 자가 치유 상태(`stop-heal-state.json`) |

## 관련 문서

- [플러그인 개발 및 배포 워크스페이스](./0002-plugin-dev-and-delivery-workspace.md)
- [플러그인 구조](./0003-plugin-structure.md)
- [Provider Support Matrix](../../../../.agents/governance/provider-support.md)
