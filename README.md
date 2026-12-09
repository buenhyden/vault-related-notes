---
title: "Vault Related Notes"
version: "3.1.0"
type: "common/readme"
status: "active"
owner: "Project Maintainers"
updated: "2026-12-09"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Vault Related Notes

## 문서 개요

### 목적과 독자

문서: Vault Related Notes. 목적과 독자: [Purpose](#purpose), [Audience](#audience).

### 책임과 적용 범위

소유자: Project Maintainers. 대상: Vault Related Notes. 책임 계층: `product`.

## 내용 계약

### 입력과 전제

입력과 전제: [Prerequisites](#prerequisites).

### 본문과 규칙

> 열린 노트와 가까운 노트를 볼트의 Qdrant 색인에서 읽기 전용으로 찾아 보여 주는 Obsidian 데스크톱 플러그인.

#### Purpose

##### Audience

- Obsidian 데스크톱에서 이 플러그인을 쓰는 볼트 운영자
- 플러그인을 고치고 릴리스하는 maintainer와 AI agents

##### Outcome

Vault Related Notes는 열린 노트의 저장된 chunk를 기준으로 Qdrant에서 가까운 노트를
찾아 목록과 그래프로 보여 주고, 볼트의 검색 CLI(`query`)로 의미 검색을 합니다.
동작은 blog-data의 vault-related-notes 0.4.0과 같고, 0.5.0부터 이 저장소에서
TypeScript로 관리하며 GitHub Release로 배포합니다.

###### Boundaries

- 읽기 전용입니다. Qdrant 읽기 전용 키만 쓰고 쓰기·관리 키는 읽지도 넘기지도 않습니다.
  색인은 운영자가 검색 CLI의 `index`로 따로 실행합니다.
- 네트워크는 설정한 Qdrant와, 플러그인이 실행하는 로컬 검색 CLI(그리고 그 CLI의 로컬
  Ollama)뿐입니다.
- Qdrant 주소·계정·키는 Obsidian SecretStorage나 사용자 환경변수에만 둡니다.
  `data.json`과 이 저장소에는 비밀값이 없습니다.
- 데스크톱 전용입니다(`isDesktopOnly`).

#### Getting Started

##### Prerequisites

- Obsidian 데스크톱 1.5.0 이상과 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 플러그인
- 볼트 안의 검색 CLI(기본 `scripts/ops/vault-semantic-search.mjs`)와 PATH의 Node
- Qdrant 주소와 vault-notes 읽기 전용 키(필요하면 Basic 계정)

##### First Use

Start에서 BRAT으로 설치하고 연결 값을 넣은 뒤, Verify로 연결을 확인하고, 문제가 있으면
Troubleshoot를 봅니다.

###### Start

1. Obsidian에서 BRAT을 설치하고 켭니다.
2. 명령 팔레트에서 `BRAT: Add a beta plugin for testing`을 실행하고
   `buenhyden/vault-related-notes`를 넣습니다. 버전을 고르라고 하면 최신 릴리스를 고릅니다.
3. 설정 › 커뮤니티 플러그인에서 Vault Related Notes를 켭니다.
4. 설정 › Vault Related Notes에서 Qdrant 주소, 컬렉션, 읽기 전용 키(와 Basic 계정)를
   넣습니다. 비워 두면 사용자 환경변수 `VAULT_SEARCH_QDRANT_URL`,
   `VAULT_SEARCH_COLLECTION`, `VAULT_RELATED_QDRANT_API_KEY`,
   `VAULT_SEARCH_QDRANT_BASIC_AUTH`를 씁니다.
5. 검색 CLI가 기본 위치가 아니면 `검색 CLI 경로`에 볼트 기준 상대 경로나 절대 경로를 넣습니다.

업데이트는 BRAT의 `Check for updates to all beta plugins`(또는 자동 업데이트)로 받습니다.
blog-data에서 파일을 복사해 쓰던 `.obsidian/plugins/vault-related-notes/`는 BRAT 설치 전에
지우고, `data.json`의 설정은 그대로 두면 이어서 쓰입니다.

###### Verify

설정의 `연결 확인` 버튼이 "연결됨"을 띄우고, 색인된 노트를 열면 관련 노트 패널(리본의
network 아이콘)이 목록을 보여 주면 됩니다.

개발과 릴리스(Node 26):

```bash
npm ci
npm run build   # tsc --noEmit 후 esbuild로 main.js
npm test        # 0.4.0 동작 시험과 빌드된 main.js 로딩 시험
```

릴리스는 `manifest.json`과 `package.json`의 `version`을 올려 병합한 뒤, 같은 값의 태그
(`v` 없이, 예: `0.5.0`)를 push합니다. `.github/workflows/plugin-release.yml`이 빌드·시험 후
`main.js`, `manifest.json`, `styles.css`를 GitHub Release에 올리고, 태그가 두 버전과 다르면
아무것도 올리지 않고 실패합니다.

저장소 문서와 거버넌스 검사는 `bash scripts/ws.sh validate`로 돌립니다. 사용법은
[Workspace commands](./scripts/README.md)가 안내합니다.

###### Troubleshoot

- "색인에 없는 노트입니다": 그 노트가 아직 색인되지 않았거나 색인 범위·제외 대상입니다.
  운영자가 검색 CLI의 `index`로 색인합니다.
- "로그인 페이지가 돌아왔습니다": Qdrant 주소가 사람이 로그인하는 경로입니다. 기계 접근
  경로와 Basic 계정을 넣습니다.
- 의미 검색이 "…가 없습니다"로 실패: `검색 CLI 경로`가 가리키는 스크립트가 없습니다.
- "Node를 실행하지 못했습니다": `Node 실행 파일`에 node의 전체 경로를 넣습니다.

#### Repository Map

##### Current Paths

최상위 디렉터리와 주요 파일의 책임은 아래 Documents 표가 소유합니다.

###### Documents

| Path | Purpose |
| --- | --- |
| `AGENTS.md`, `CLAUDE.md` | 지원 provider의 얇은 runtime adapter |
| 폴더별 `AGENTS.md` | 역할이 있는 폴더에서 README.md(사람용) 옆에 두는 AI 에이전트용 라우트 |
| `.claude/`, `.codex/` | Claude와 Codex의 provider-native runtime configuration |
| `.github/` | repository metadata, pull request 양식, CI workflow |
| `.agents/` | governance, roles, skills, provider routes를 소유하는 공통 governance 권위 |
| `docs/01.requirements/` | 숫자 경로의 단일 Requirement Package |
| `docs/02.architecture/` | 현재 architecture description과 지속적인 decision record |
| `docs/03.specs/` | Spec Package와 그 안의 Spec, Plan, Task, 선택적 native contract 및 검증 증거 |
| `docs/05.operations/` | 숫자 경로의 guide, policy, runbook과 incident/postmortem |
| `docs/90.references/` | research, audit, data package의 비권위 증거 |
| `docs/98.archive/` | disposition catalog와 대체된 결정 본문; 그 밖의 이전 본문은 Git 이력으로 복구 |
| `docs/99.templates/` | 문서 registry, contracts, template forms |
| `src/` | 플러그인 TypeScript 원본(`core.ts` 로직, `main.ts` Obsidian 화면) |
| `manifest.json`, `styles.css` | Obsidian 플러그인 manifest와 스타일(릴리스 자산) |
| `package.json`, `tsconfig.json`, `esbuild.config.mjs` | npm 빌드와 시험 설정 |
| `scripts/` | bootstrap, validation, security, maintenance automation |
| `tests/` | 템플릿 contract test와 플러그인 시험(`tests/application/`) |
| `.agents/evaluations/` | 템플릿과 파생 프로젝트의 평가 자료; 정책 권한 없음 |
| `_workspace/README.md` | 분석과 dry-run 같은 repo-support 임시 산출물을 위한 격리된 작업 공간 |

###### Canonical Entry Points

정본 정책의 진입점은 루트 [AGENTS.md](./AGENTS.md) 라우터와 [`.agents/`](.agents/README.md) 아래 governance 문서이며, 문서 계약의 기계 판독 정본은 `docs/99.templates/registry.json`입니다. 시작 절차는 위 Getting Started가, 현행 문서는 Support의 Related Documentation이, 유지 책임은 Repository Map의 Owners가 안내합니다.

##### Owners

각 디렉터리의 소유 역할은 그 폴더의 `AGENTS.md` Instruction Precedence가 정하며, 위 Documents 표는 그 정본을 복제하지 않습니다.

이 README의 유지 책임은 front matter의 `owner`인 Project Maintainers에 있습니다.

#### Support

##### Help

오류나 문의는 위 Troubleshoot에 따라 변경을 소유한 Spec Task에 실제 입력과 결과를 기록하고 해당 소유자에게 넘깁니다.

##### Related Documentation

- [Workspace agent router](./AGENTS.md)
- [Documentation hub](./docs/README.md)
- [Common agent governance](.agents/README.md)
- Spec Packages (`docs/03.specs/README.md`)
- Supporting reference evidence (`docs/90.references/README.md`)
- Template Catalog (`docs/99.templates/README.md`)
- [Workspace commands](./scripts/README.md)
- [Test surface](./tests/README.md)
- [Evaluation surface](./.agents/evaluations/README.md)
- [Design system](./DESIGN.md)

## 적용과 확인

### 적용 방법

내용: [본문과 규칙](#본문과-규칙).

### 확인 기준

내용: [본문과 규칙](#본문과-규칙).

## 관계와 출처

### 관련 문서

내용: [본문과 규칙](#본문과-규칙).

### 외부 근거

내용: [본문과 규칙](#본문과-규칙).
