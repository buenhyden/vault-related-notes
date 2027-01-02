---
title: "Vault Related Notes"
version: "4.0.0"
type: "common/readme"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Vault Related Notes

> 열린 노트와 가까운 노트와 의미 검색 결과를 Wiki의 HTTPS API v1에서 읽기 전용으로 가져와 보여 주는 Obsidian 데스크톱 플러그인 (`isDesktopOnly: true`, 런타임 의존성 0개, `main.js <= 150 KiB`).

## 주요 기능

- **관련 노트 사이드바 패널**: 목록·SVG 포스 그래프 전환, 고정(`고정`/`고정됨`), `미링크만` 필터, 실시간 키워드 필터, 정렬(`유사도순`/`미링크 우선`/`제목순`/`경로순`), 위키링크 복사 및 안전한 커서 삽입, hover preview, drag-to-link, 발췌문 토글.
- **향상된 그래프 뷰**: 캔버스 툴바(`+`/`−`/`맞춤`/`라벨`/`피어선`), 자동 맞춤 `viewBox`, 라벨 겹침 회피, 폴더별 색상 및 인터랙티브 범례 칩, 노드 상세 인스펙터, 키보드 탐색 및 확대/축소.
- **의미 검색 모달**: 최대 200자 검색어를 읽기 전용 Wiki API v1(`POST /v1/search`)으로 조회하며 `**/R-Personal-Briefing`을 항상 강제 제외합니다.
- **보안 설정 탭**: Wiki HTTPS URL과 읽기 전용 Bearer 토큰을 Obsidian `SecretStorage`에만 저장하며 `data.json`에는 어떤 자격증명도 저장하지 않습니다.

## 설치 및 시작 (Obsidian + BRAT)

1. Obsidian 데스크톱(`1.5.0+`)에서 [BRAT](https://github.com/TfTHacker/obsidian42-brat)을 설치합니다.
2. `BRAT: Add a beta plugin for testing`에서 `buenhyden/vault-related-notes`를 등록합니다.
3. 설정 › Vault Related Notes에서 `Wiki HTTPS 주소`와 읽기 전용 `Wiki 토큰`을 입력한 뒤 `Wiki 연결 확인`으로 검증합니다.

## 로컬 개발 및 검증 (100% TypeScript / Node 26 ESM)

```bash
npm ci --ignore-scripts
npm run hooks:install              # 최초 1회: 순수 Node 26 ESM .githooks/ 활성화
npm run dev                        # esbuild 개발 번들 감시 모드
npm run verify:fast                # 5초 미만 고속 루프 (2B-R1 레이아웃 + oxfmt + oxlint + 증분 tsc + 단위)
npm run test:contract              # 계약·샘플 볼트 비파괴·Oxlint 음성 대조·20개 골든 평가 검증
npm run check                      # 풀 로컬 게이트 (lint + typecheck + LCOV 바닥값 + secret:scan + validate:workspace)
npm run docs:upkeep                # 7대 문서 위생 감사 (docs-upkeep / doc-hygiene-auditor)
npm run test:coverage:diff         # PR 변경 라인 LCOV 커버리지 검사 (>= 90%)
npm run harness:codify             # 주간 요청->거버넌스/스킬 코드화 검토
npm run audit:high                 # R1 high/critical 의존성 보안 감사
```

## 저장소 구조

| Path | Purpose |
| --- | --- |
| `src/` | 플러그인 TypeScript 소스 (`core.ts`, `wiki.ts`, `main.ts`) 및 단방향 레이어링 |
| `tests/application/` | Node 26 `node:test` 단위·계약·통합·커버리지·하네스 테스트 ([Test Surface](./tests/README.md)) |
| `.github/` | 순수 Node 26 ESM 워크플로(`ci-global`, `ci-security`, `pr-lint`, `plugin-release`, `codification-weekly`, `labeler`, `stale`) 및 `.github/scripts/*.mjs` ([Surface](./.github/repository-surface.md)) |
| `.githooks/` | 순수 Node 26 ESM Git 훅 (`pre-commit`, `commit-msg`, `pre-push`) |
| `AGENTS.md`, `CLAUDE.md`, `workspace-profile.yaml` | 2B-R1 2파일 AI 지침 진입점 및 `2027.01.3` 워크스페이스 프로파일 |
| `.agents/`, `.claude/`, `.codex/` | 2B-R1 3대 AI 디렉터리: 공통 거버넌스·6역할·6공통스킬 + `.agents/local/` Obsidian 오버레이 ([Local Overlay](./.agents/local/README.md)) |
| `docs/` | Stage 00 한글 정책·전역 아키텍처(`docs/00.workspace/02.architecture/`), Stage 01 요구사항, Stage 03 활성 Spec(`design.md`·8필드 `tasks.md`), Stage 05 운영 가이드, Stage 90 감사, Stage 98 동결 아카이브, Stage 99 템플릿 ([Docs Hub](./docs/README.md)) |
| `DESIGN.md`, `manifest.json`, `styles.css`, `CHANGELOG.md` | 디자인 시스템 토큰, 플러그인 매니페스트(`0.9.2`), 스타일시트, 릴리스 이력 |

## 관련 문서

- [Workspace Agent Router](./AGENTS.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Documentation Hub](./docs/README.md)
- [Common Agent Governance](./.agents/README.md)
- [Obsidian Local Overlay](./.agents/local/README.md)
- [GitHub Repository Surface](./.github/repository-surface.md)
- [Test Surface](./tests/README.md)
- [QA 및 CI/CD 운영 가이드](./docs/05.operations/01.guides/0003-qa-cicd-workflow.md)
- [Design System](./DESIGN.md)
