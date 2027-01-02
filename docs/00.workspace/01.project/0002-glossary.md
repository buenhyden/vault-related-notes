---
title: "워크스페이스 용어집"
version: "2.0.0"
type: "workspace/glossary"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
artifact_id: "GLS-0002"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 워크스페이스 용어집

| 용어 | 정의 |
| --- | --- |
| **Vault Related Notes** | 읽기 전용 Wiki HTTPS API v1로부터 현재 노트와 관련된 노트 목록·그래프 및 의미 검색 결과를 표시하는 Obsidian 데스크톱 전용 플러그인 (`isDesktopOnly: true`, 런타임 의존성 0개, `main.js <= 150 KiB`). |
| **2B-R1 레이아웃 가드** | `.agents/`, `.claude/`, `.codex/` 3대 디렉터리 및 `AGENTS.md`, `CLAUDE.md` 2대 지침 파일만 허용하고 금지 경로 감지 시 종료 코드 `2`를 반환하는 결정론적 가드(`verify-fast.mjs`, `hook-runtime.mjs`). |
| **3폴더 런타임** | `.workspace-tmp/`(종료 시 폴더까지 완전 삭제), `.workspace-memory/`(공유 장기 메모리 9대 대상), `.workspace-sessions/`(요청 브리프 `RB-YYYYMMDD-SEQ.md`, 락, OTel JSONL 트레이스 6대 축). |
| **Guarded Autonomous Merge** | `verify:fast` PASS + 독립 검수(`code-reviewer` + `anti_tamper`) `VERDICT: PASS` + 원격 CI 필수 체크 PASS + 병합 충돌 0건의 4대 전제를 모두 만족할 때만 허용되는 무승인 PR 병합(`--admin` 영구 금지). |
| **R1 보안 우회** | `high`/`critical` 보안 취약점(`CVSS >= 7.0`)은 일반 7~14일 쿨다운을 즉시 우회하되 자동 병합(`security_automerge: false`)은 금지하고 수동 리뷰 후 적용하는 정책. |
| **Wiki-Contract** | Wiki API 응답의 호환 버전을 검증하는 필수 `1.x` HTTP 응답 헤더. |
| **R-Personal-Briefing 제외** | 모든 `/v1/related` 및 `/v1/search` 요청과 뷰 렌더링에서 무조건 강제되는 개인 브리핑 경로 제외 규칙(`**/R-Personal-Briefing`). |
