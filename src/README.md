---
title: "Plugin Source Surface"
version: "1.0.0"
type: "common/readme"
status: "active"
owner: "Frontend Engineer"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Plugin Source Surface

## 내용 계약

### 본문과 규칙

#### Surface Responsibility

##### Purpose and Readers

이 디렉터리는 Vault Related Notes Obsidian 데스크톱 플러그인의 TypeScript 제품 소스를
보관합니다. 순수 도메인 로직(`core.ts`), 읽기 전용 Wiki API 클라이언트(`wiki.ts`),
Obsidian UI·뷰·설정 통합(`main.ts`)을 세 개의 모듈로 분리해 유지합니다.

###### Audience

플러그인 기능을 구현·수정하는 Frontend Engineer, 계약과 테스트를 검증하는 QA Inspector,
그리고 `src/` 아래를 변경하기 전에 계층 경계와 검증 명령을 확인해야 하는 에이전트.

##### Inputs and Outputs

여기서 소유하는 것:

- `core.ts`: Obsidian 비의존 순수 로직(HTTPS URL 정규화, 제외 패턴, 유사도 필터·정렬,
  폴더 그룹, 그래프 레이아웃·뷰박스, `RevisionCache`).
- `wiki.ts`: Obsidian 비의존 읽기 전용 Wiki HTTPS API 클라이언트(`/v1/related`,
  `/v1/search`, 연결 확인, `Wiki-Contract: 1` 검증, `**/R-Personal-Briefing` 강제 제외,
  오류 메시지 무해화).
- `main.ts`: Obsidian 플러그인 엔트리포인트(`ItemView`, 리스트/그래프 UI, `SearchModal`,
  `PluginSettingTab`, `SecretStorage` 자격증명 관리).

프로덕션 소스는 외부 런타임 npm 의존성을 추가하지 않으며(`WS-AD-0003`), 자식 프로세스를
실행하거나 환경 변수를 읽지 않습니다.

#### Contents

##### Current Items

이 디렉터리는 아래 Documents에 나열된 직접 하위 파일로 구성됩니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [AGENTS.md](./AGENTS.md) | AI 에이전트용 플러그인 소스 폴더 라우트 |
| [CLAUDE.md](./CLAUDE.md) | Claude가 같은 폴더의 `AGENTS.md`를 읽게 하는 import |
| [core.ts](./core.ts) | Obsidian 비의존 순수 로직과 `RevisionCache` |
| [wiki.ts](./wiki.ts) | 읽기 전용 Wiki API v1 클라이언트와 응답 정규화 |
| [main.ts](./main.ts) | Obsidian 플러그인 엔트리포인트, 관련 노트 뷰, 검색 모달, 설정 탭 |

##### Classification

`core.ts`와 `wiki.ts`는 Obsidian 런타임 없이 Node 26에서 직접 단위 테스트하는 순수
모듈이고, `main.ts`는 `esbuild.config.mjs`로 루트 `main.js`에 번들되어 통합 테스트와
Obsidian 데스크톱이 로드하는 호스트 어댑터입니다. 의존 방향은 항상
`main.ts -> wiki.ts -> core.ts` 단방향을 유지합니다.

#### Workflow

##### Create and Review

변경 전 `AGENTS.md`와 해당 도메인 Skill을 읽고, 수정 뒤 `npm run format`,
`npm run check`, `npm run test:unit`으로 린트·타입체크·번들·단위/통합 테스트·커버리지
바닥값(`src/core.ts` 90%, `src/wiki.ts` 90%, `main.js` 95%)을 확인합니다.

###### Authority Boundary

제품 요구 범위는 `docs/01.requirements/0001-project-intake.md`(`REQ-0001`), 구조와
제약은 [WS-AD-0003](../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)와
[WS-ADR-0001](../docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md),
시각·접근성 토큰은 [DESIGN.md](../DESIGN.md), 품질·커버리지 기준은
[Quality Standards](../docs/00.workspace/04.quality/0005-quality-standards.md)가 소유합니다.

##### Change and Retirement

모듈을 추가·분리하거나 제거할 때는 위 Documents 표, `package.json`의 `coverageFloors`,
`.github/scripts/triage-pr-review.mjs`, 그리고 `WS-AD-0003`을 같은 변경 안에서 함께
갱신합니다.

#### Related Documents

##### Upstream and Downstream

제품 테스트는 [Application Tests](../tests/application/README.md)가 검증하며, 에이전트
작업 절차는 [AGENTS.md](./AGENTS.md)가 안내합니다.

##### Policy and Templates

- [Plugin Structure (WS-AD-0003)](../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)
- [Wiki-Only Search (WS-ADR-0001)](../docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md)
- [Design System](../DESIGN.md)
- [Quality Standards](../docs/00.workspace/04.quality/0005-quality-standards.md)
- [Data Handling](../docs/00.workspace/04.quality/0002-data-handling.md)
