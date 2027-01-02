---
title: "워크스페이스 기준 및 권한 우선순위"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0001"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 워크스페이스 기준 및 권한 우선순위

## 1. 권한과 우선순위 (`Authority and Precedence`)

1. 현재 사용자 지시 및 승인된 요청 브리프(`.workspace-sessions/{id}/briefs/RB-YYYYMMDD-SEQ.md`)가 최우선합니다.
2. 저장소 프로파일 정본은 루트 [workspace-profile.yaml](../../../workspace-profile.yaml)(`schema_version: 2027.01.3`)입니다.
3. 인간 대상 거버넌스·프로세스·품질·전역 아키텍처 정책 정본은 Stage 00(`docs/00.workspace/`, 한글 기본 — D2-A)입니다.
4. AI Agent 실행 규칙·역할·스킬·라우팅 정본은 `.agents/`(순수 영어 — D2-A)와 `.agents/local/`(Obsidian 전용 오버레이)입니다.
5. 문서 형식과 스키마는 Stage 99(`docs/99.templates/`)가 소유하며, Stage 90(`docs/90.references/`)과 Stage 98(`docs/98.archive/`)은 비권위 증거·동결 보관 계층입니다.

## 2. 2B-R1 설정 경계 및 네이티브 런타임 불변식

- **AI 설정 디렉터리 3종 제한**: `.agents/`, `.claude/`, `.codex/` 외 금지(`.agent/`, `.gemini/`, `.cursor/`, `.windsurf/`, `.workspace/`, 최상위 `docs/02.architecture/` 영구 금지).
- **AI 지침 마크다운 2종 제한**: `AGENTS.md`, `CLAUDE.md` 외 금지(`GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md` 영구 금지).
- **100% TypeScript / Node 26 ESM**: 모든 플러그인 코드, 테스트, Git 훅(`.githooks/`), AI 훅(`.github/scripts/hook-runtime.mjs`), 검증기(`verify-fast.mjs`, `validate-workspace.mjs`)는 Node 26 ESM 네이티브로만 구현하며 외래 Python/Bash 스크립트 `0`건을 유지합니다.

## 관련 문서

- [Approval Boundaries](../04.quality/0001-approval-boundaries.md)
- [Documentation Protocol](../03.process/0002-documentation-protocol.md)
- [Quality Standards](../04.quality/0005-quality-standards.md)
