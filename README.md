---
title: "Vault Related Notes"
version: "3.2.0"
type: "common/readme"
status: "active"
owner: "Project Maintainers"
updated: "2026-12-19"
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
- 0.5.1부터 Qdrant HTTPS 주소·계정·키는 Obsidian SecretStorage나 사용자 환경변수에서만 읽습니다.
  이전 0.5.0은 설정에 입력한 주소를 `data.json`에 두므로, 0.5.0에서 주소를 비공개로 유지하려면
  `VAULT_SEARCH_QDRANT_URL`을 사용하고 주소 필드를 비웁니다. 어느 버전에서든 주소에 자격 증명을 넣지 않습니다.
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
수동 사본에서 BRAT으로 전환할 때는 한 Vault에 실행 사본과 업데이트 관리자를 하나만 둡니다.

1. 이전 설정 파일에 비공개 Qdrant 주소가 들어 있다면 먼저 `VAULT_SEARCH_QDRANT_URL`로
   옮기고 플러그인의 주소 필드를 비웁니다. Obsidian에서 Vault Related Notes를 비활성화합니다.
   기존 플러그인 폴더의 `main.js`,
   `manifest.json`, `styles.css`와 `data.json`을 안전한 별도 위치에 복구용으로 백업합니다.
   비밀은 SecretStorage에 두고 설정 파일이나 로그로 복사하지 않습니다.
2. 복구 사본을 확인한 뒤 기존 플러그인 폴더에서는 실행 자산 세 파일만 제거하고, BRAT에
   `buenhyden/vault-related-notes`를 등록합니다. 플러그인 폴더와 `data.json`은 보존합니다.
3. 설정이 사라졌으면 백업한 `data.json`을 복원하고, 플러그인을 활성화한 뒤 Obsidian을
   다시 불러옵니다. SecretStorage는 별도로 관리하며 비밀 값을 설정 파일로 옮기지 않습니다.
   0.5.1 이상에서는 기존의 유효한 HTTPS 주소를 SecretStorage에 보존하거나 같은 환경변수 주소를 확인한
   뒤 설정 파일에서 지웁니다. 둘 다 안 되면 기존 파일을 보존하고 다른 설정 저장도 보류합니다.
   기존 HTTPS 주소를 환경변수에 설정하거나 유효한 주소를 SecretStorage에 저장한 뒤 다시 저장합니다.
4. 설치된 `manifest.json`의 버전과 해당 GitHub Release의 태그가 같은지 확인합니다.
   설치된 세 자산의 SHA-256을 해당 릴리스와 비교합니다. manifest의 해시만 다르면 JSON 필드가
   모두 같은지 확인합니다. 필드까지 다르거나 `main.js`·`styles.css`가 다르면 전환을 중단합니다.
   마지막으로 연결 확인과 패널을 확인합니다.
5. 실패하면 플러그인을 비활성화하고 BRAT의 이 플러그인 등록을 해제해 다시 덮어쓰지 않게 한 뒤,
   백업한 세 자산과 필요한 `data.json`을 복원합니다. 한 번만 활성화하고 Obsidian을 다시 불러와
   이전 버전·연결·패널을 확인합니다. 수동 사본으로 복구한 동안 BRAT에는 재등록하지 않습니다.
   이전 패널 색인용 쓰기 키는 복구 대상이 아닙니다. 필요한 운영 색인은 CLI에서 실행합니다.

###### 소비 계약과 현재 한계

플러그인은 blog-data `dev`의 `0e85df3e73b2190473fa60a47e10ad0091f1c398`에서 확인한
검색 CLI의 `query --json --limit 30 --vault <경로> -- <질의>`를 소비합니다. `-`로 시작하는
질의도 옵션이 아닌 검색어로 전달합니다. 종료 0이면 stdout은
Qdrant에 저장된 `path`, `title`, `heading`, `score`, `file_sha256`, `text`에 `source`를 붙인 JSON
배열입니다. CLI는 삭제·제외 노트를 숨기고 수정된 노트는 `source: changed`, `text: null`로
반환합니다. 0.5.1 이상에서는 `current` 중 Vault 상대 Markdown 경로·유한 점수·SHA-256이 유효하고
표시 시점에 로컬 해시가 일치하는 결과만 보여 줍니다. 호환되지 않는 응답과 0이 아닌 종료는
검색 실패입니다(CLI 종료 2: 인자·설정 오류, 1: 실행 실패). stderr의 경고는 결과가 일부
빠졌을 수 있음을 나타냅니다. CLI `query --provided`는
Wiki용 제공 규칙과 커밋된 `dev` 원문을 별도로 대조하며, 패널과 플러그인 검색은 이 보장을 제공하지 않습니다.

이 소스의 패널은 Qdrant의 `path`, `title`, `heading`, `text`, `embed_contract`,
`file_sha256` payload를 사용합니다. 열린 노트와 추천 노트의 현재 파일 해시를 색인과
대조하고 일치하지 않거나 파일이 없는 결과는 숨깁니다. 해시가 없는 이전 색인도 숨기므로
운영자의 색인 갱신이 필요합니다. 로컬 파일 변경과 설정 변경은 패널 캐시를 비웁니다.
패널은 열린 노트에서 선택한 임베딩 계약과 같은 계약의 벡터만 추천합니다. 패널의 새로
고침은 캐시를 비울 뿐 색인을 갱신하지 않습니다. 인덱스 갱신과
삭제된 자료 정리는 blog-data 운영자가 CLI `index`와 필요한 `--prune`으로 수행합니다.
이 동작은 0.5.1 릴리스부터 반영되어 있습니다.

CLI는 `VAULT_SEARCH_QDRANT_URL`, `VAULT_SEARCH_COLLECTION`, 선택적인 `VAULT_SEARCH_QDRANT_BASIC_AUTH`,
로컬 `VAULT_SEARCH_OLLAMA_URL`, 선택적인 `VAULT_SEARCH_MODEL`을 사용합니다. 검색에는
`VAULT_SEARCH_QDRANT_READ_KEY`가 필요합니다. 설정에 저장한 읽기 키나
`VAULT_RELATED_QDRANT_API_KEY`를 이 이름으로 전달합니다. 자식에는 명시한 읽기 설정과 Node 실행에
필요한 환경변수만 전달하므로 `VAULT_SEARCH_QDRANT_API_KEY`나 다른 상속 자격은 넘기지 않습니다.
CLI의 기본 색인 범위는 `10_Inbox`, `20_ZK`, `30_PARA`이며,
`VAULT_SEARCH_EXCLUDE`를 따로 지정하지 않으면 `AGENTS.md`, `CLAUDE.md`를 제외합니다.
플러그인의 제외 설정은 표시만 제한하므로 운영자가 양쪽을 일치시켜야 합니다. 경로는 `/` 구분자를
쓰며 `\`로 적힌 경로를 변환하지 않습니다. 폴더 경계·파일명과 `*`, `?`, `**/` 패턴은
해당 CLI 버전의 `isExcluded` 의미를 따릅니다.

###### Verify

설정의 `연결 확인` 버튼이 "연결됨"을 띄우고, 색인된 노트를 열면 관련 노트 패널(리본의
network 아이콘)이 목록을 보여 주면 됩니다.

개발과 릴리스(Node 26):

```bash
npm ci
bash scripts/harness/install-push-guard.sh  # 최초 1회: 로컬 pre-commit/commit-msg/pre-push 훅 활성화
npm run lint          # oxlint --deny-warnings (TS/JS 정적 린트)
npm run typecheck     # tsc --noEmit (타입 검사)
npm run build         # typecheck 후 esbuild로 main.js 번들
npm test              # 빌드 + 21건 동작 시험과 빌드된 main.js 로딩 시험
npm run test:coverage # LCOV 커버리지 측정 (CI 기준 90% 이상)
```

릴리스는 `manifest.json`과 `package.json`의 `version`을 올려 병합한 뒤, 같은 값의 태그
(`v` 없이, 예: `0.5.0`)를 push합니다. `.github/workflows/plugin-release.yml`이 빌드·시험 후
`main.js`, `manifest.json`, `styles.css`를 GitHub Release에 올리고, 태그가 두 버전과 다르면
아무것도 올리지 않고 실패합니다.

저장소 문서와 거버넌스 검사는 `bash scripts/ws.sh validate`로 돌립니다. 사용법은
[Workspace commands](./scripts/README.md)가 안내합니다.

###### Troubleshoot

- "현재 노트와 일치하는 색인이 없습니다": 아직 색인되지 않았거나 색인 뒤 바뀌었거나,
  색인 범위 밖 또는 제외 대상입니다. 색인할 자료라면 운영자가 검색 CLI의 `index`로 갱신합니다.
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
| `.claude/`, `.codex/`, `.agents/hooks.json` | Claude, Codex, Antigravity의 provider-native runtime 설정·투영 |
| `.github/` | repository metadata, pull request 양식, CI workflow |
| `.agents/` | governance, config, roles, skills, provider routes를 소유하는 공통 governance 권위 |
| `docs/00.workspace/` | 워크스페이스(W) 계층 공통 정책, 제어 평면 아키텍처, 환경·유지보수 정본 |
| `docs/01.requirements/` | 숫자 경로의 단일 Requirement Package |
| `docs/02.architecture/` | 현재 architecture description과 지속적인 decision record |
| `docs/03.specs/` | Spec Package와 그 안의 Spec, Plan, Task, 선택적 native contract 및 검증 증거 |
| `docs/05.operations/` | 숫자 경로의 guide, policy, runbook과 incident/postmortem |
| `docs/90.references/` | research, audit, data package의 비권위 증거 |
| `docs/98.archive/` | 공식 `deprecated` 지속 문서 보관 및 disposition catalog; 그 밖의 이전 본문은 Git 이력으로 복구 |
| `docs/99.templates/` | 문서 registry, contracts, template forms |
| `src/` | 플러그인 TypeScript 원본(`core.ts` 로직, `main.ts` Obsidian 화면) |
| `manifest.json`, `styles.css` | Obsidian 플러그인 manifest와 스타일(릴리스 자산) |
| `package.json`, `tsconfig.json`, `esbuild.config.mjs` | npm 빌드, 린트(`oxlint`)와 시험 설정 |
| `scripts/` | bootstrap, validation, security, maintenance automation |
| `tests/` | 템플릿 contract test와 플러그인 시험(`tests/application/`) |
| `.agents/evaluations/` | 템플릿과 파생 프로젝트의 평가 자료; 정책 권한 없음 |
| `.workspace/**` | 분석과 dry-run 같은 repo-support 임시 산출물을 위한 격리된 작업 공간 |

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
