---
title: "Vault Related Notes 플러그인 구조"
version: "2.0.0"
type: "workspace/architecture"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
artifact_id: "WS-AD-0003"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Vault Related Notes 플러그인 구조 (`WS-AD-0003`)

## 1. 단방향 3모듈 레이어링

플러그인 소스는 엄격한 단방향 의존성(`src/main.ts -> src/wiki.ts -> src/core.ts`)을 유지하며 `.oxlintrc.json`과 `tests/application/plugin-contract.test.mjs`가 이를 기계적으로 강제합니다.

| 모듈 | 책임 | 금지 사항 |
| --- | --- | --- |
| `src/core.ts` | HTTPS URL 검증(`httpsUrl`), 제외 규칙·볼트 Markdown 경로 판별, 필터/정렬(`filterGraph`), 결정론적 그래프 힘 레이아웃(`forceLayout`, `labelOffsets`, `fitViewBox`), `RevisionCache` | `obsidian`, `child_process`, `process.env` 금지 |
| `src/wiki.ts` | 읽기 전용 Wiki HTTPS API v1 클라이언트(`/v1/related`, `/v1/search`, `wiki.check`), `Wiki-Contract: 1.x` 검증, 강제 `**/R-Personal-Briefing` 제외 및 상한(`200`개/`200`자), URL·토큰·원시 응답 본문 마스킹 | `obsidian`, `child_process`, `process.env`, 쓰기/관리 API 호출 금지 |
| `src/main.ts` | Obsidian `Plugin` 생명주기, `RelatedView`(목록·그래프), `SearchModal`, `SettingTab`, `SecretStorage` 전용 자격증명 저장 및 레거시 키 자동 파기 | `data.json` 내 URL/토큰 저장 금지, 노트 본문 전송 금지, `child_process`/`process.env` 금지 |

## 2. 번들·보안·UI 불변식

- **데스크톱 전용·무의존성·경량 번들**: `manifest.json` `isDesktopOnly: true`, 런타임 npm 의존성 `0`개, `esbuild` 프로덕션 번들 `main.js <= 150 KiB`.
- **호스트 테마 우선 & WCAG 2.2 AA**: `styles.css`는 Obsidian 호스트 CSS 변수를 최우선 사용하고 `--vrn-*` 콘솔 폴백 토큰([DESIGN.md](../../../../DESIGN.md))과 `24px` 이상 타깃·키보드 조작을 보장합니다.
- **로컬 기술 스킬 및 골든 평가**: `.agents/local/`에 4종 Obsidian 스킬과 20개 골든 평가 데이터셋이 상주합니다.

## 관련 문서

- [Wiki-Only Search 결정 (`WS-ADR-0001`)](../02.decisions/0001-wiki-only-search.md)
- [디자인 시스템 정책](../../04.quality/0003-design-system.md)
- [데이터 처리 및 보안 정책](../../04.quality/0002-data-handling.md)
