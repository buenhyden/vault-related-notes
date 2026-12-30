---
title: "Vault Related Notes"
version: "3.8.0"
type: "common/readme"
status: "active"
owner: "Project Maintainers"
updated: "2026-12-30"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Vault Related Notes

## 내용 계약

### 본문과 규칙

> 열린 노트와 가까운 노트를 볼트의 Qdrant 색인에서 읽기 전용으로 찾아 보여 주고, 볼트의 검색 CLI로 의미 검색(`query`)과 사용자가 확인한 색인 갱신(`index`)을 실행하는 Obsidian 데스크톱 플러그인.

#### Purpose

##### Audience

- Obsidian 데스크톱(`1.5.0+`)에서 이 플러그인을 설치·설정해 사용하는 볼트 운영자
- TypeScript 플러그인 소스, 검증·CI/CD 워크플로우, 거버넌스 문서를 수정하고 릴리스하는 maintainer와 기여자
- 저장소의 정본 경로와 진입점을 확인하는 AI 에이전트

##### Outcome

Vault Related Notes는 열린 마크다운 노트의 저장된 chunk를 기준으로 Qdrant에서 가장 가까운 노트를 찾아 사이드바 패널의 목록과 그래프로 보여 주고, 볼트의 검색 CLI(`query`)를 호출해 의미 검색 모달을 제공합니다. 동작은 blog-data의 `vault-related-notes 0.4.0`을 계승하며, `0.5.0`부터 이 독립 저장소에서 TypeScript(`esbuild`)로 관리하고 `0.9.2` 현재 버전 기준으로 GitHub Release와 BRAT을 통해 배포합니다.

###### 주요 기능

- **관련 노트 사이드바 패널**: 리본 아이콘(`network`) 또는 명령으로 열며, 목록과 SVG 포스 그래프 모드를 전환할 수 있습니다. 패널 고정(`고정`/`고정됨`), `미링크만` 필터, 실시간 키워드 필터(`결과 필터…`), 정렬(`유사도순`/`미링크 우선`/`제목순`/`경로순`), 항목별 위키링크 `복사` 및 안전한 `링크 삽입`(열린 소스 편집기 커서에 삽입, 편집기가 없으면 디스크 쓰기 없이 클립보드 복사 폴백), hover preview, drag-to-link, 일치 구절 한 줄 요약 토글, 표시 개수 설정(`1–50`, 기본 `10`), 최소 유사도 필터(`0–1`, 기본 `0`), 오래된 색인 안내 인라인 갱신 버튼, 파일·설정 변경 시 캐시 무효화를 지원합니다.
- **향상된 그래프 뷰**: 캔버스 툴바(`+`/`−`/`맞춤`/`라벨`/`피어선`), 자동 맞춤 `viewBox`, 라벨 겹침 회피, 유사도 비례 연결선 굵기, 상위 폴더별 동적 색상 및 인터랙티브 범례 필터 칩(폴더·`이미 링크됨`·`서로 가까움`), 노드 우클릭 컨텍스트 메뉴, 마지막 호버/포커스 노드의 상세 인스펙터 스트립(`열기`·`새 탭`·`링크 복사`·`링크 삽입`), 키보드 포커스·`Enter`/`Space` 탐색 및 `+`/`-`/`0` 확대·축소·초기화를 지원합니다.
- **의미 검색 모달**: 볼트 검색 CLI의 `query --json`을 자식 프로세스로 실행(기본 30초 제한 시간, 모달 닫힘·재검색 시 실행 중인 프로세스 자동 중단)해 현재 로컬 파일 해시(`file_sha256`)가 일치하는 검색 결과만 표시합니다. 일치 발췌문(`showExcerpt` 연동), hover preview, drag-to-link, 오래된 결과 숨김 시 인라인 확인형 색인 갱신 버튼을 지원합니다.
- **보이지 않는 문자 표시**: 제목·경로·소제목·발췌문에 섞인 폭 없는 공백이나 글자 방향을 바꾸는 문자를 `[U+200B]`처럼 코드로 보여 줍니다. 링크 열기·복사·삽입은 원래 글자를 그대로 씁니다.
- **Wiki 검색 방식 (시험 중, 기본 꺼짐)**: 설정의 `검색 방식`을 `Wiki`로 바꾸면 관련 노트와 의미 검색을 Qdrant와 검색 CLI 대신 Wiki의 HTTPS API에서 가져옵니다. Wiki 주소와 읽기 전용 토큰은 `SecretStorage`에만 저장합니다. Wiki는 푸시한 노트를 수집하므로, 그 뒤에 바뀐 노트가 있으면 결과와 함께 알려 줍니다.
- **Obsidian 명령 5종**: `관련 노트 열기`, `관련 노트 새로 고침`, `의미 검색`, `노트 색인 갱신`, `관련 노트 링크 복사`
- **보안 설정 탭**: Qdrant HTTPS 주소, Basic 계정, 읽기 전용 키를 Obsidian `SecretStorage`(암호화 저장소) 또는 사용자 환경변수로 관리하며, 컬렉션·제외 패턴·표시할 관련 노트 수·최소 유사도·검색 CLI 경로·로컬 Ollama 주소·Node 실행 파일 설정을 제공합니다. `연결 확인`은 Qdrant 읽기와 벡터 검색을, `의미 검색 확인`은 검색 CLI·Ollama·Qdrant를 함께 시험합니다(설정 닫힘·언로드 시 진행 중인 진단 자동 중단).
- **노트 색인 갱신**: 설정 탭, 관련 노트 패널의 `⋯` 메뉴·오래된 색인 안내 인라인 버튼, 검색 모달 인라인 버튼 또는 명령 팔레트에서 바뀐 노트와 없어진 노트 수를 먼저 보여 주고, 사용자가 고른 대로 검색 CLI의 `index`를 실행합니다. 실행 중에는 중지할 수 있고 자동으로는 실행하지 않습니다.

###### Boundaries

- 패널과 의미 검색은 읽기 전용입니다. 플러그인은 Qdrant 읽기 전용 키만 사용하며 쓰기·관리 키는 읽지도 자식 프로세스로 넘기지도 않습니다. 색인 갱신과 정리는 사용자가 확인한 경우에만 검색 CLI의 `index`(`--prune`)로 실행합니다. 이때 플러그인은 색인용 환경 파일의 경로만 넘기고, 쓰기 키는 CLI를 실행하는 Node가 그 파일에서 직접 읽습니다.
- 네트워크 통신은 설정한 Qdrant HTTPS 엔드포인트와, 플러그인이 실행하는 로컬 검색 CLI(및 그 CLI가 호출하는 로컬 Ollama), 그리고 `검색 방식`을 `Wiki`로 바꾼 동안의 Wiki HTTPS 주소뿐이며 텔레메트리는 없습니다. Wiki에는 열린 노트의 경로, 검색어, 프로젝트 이름과 제외 설정만 보내고 노트 본문은 보내지 않습니다.
- `0.5.1`부터 Qdrant HTTPS 주소·Basic 계정·읽기 전용 키는 Obsidian `SecretStorage`나 사용자 환경변수에서만 읽으며 `data.json`에는 저장하지 않습니다. 이전 `0.5.0`에서 주소 비공개를 유지하려면 `VAULT_SEARCH_QDRANT_URL`을 사용하고 주소 필드를 비웁니다. 어느 버전에서든 주소 문자열에 자격 증명을 넣지 않습니다.
- 데스크톱 전용입니다(`isDesktopOnly: true`).

#### Getting Started

##### Prerequisites

- **사용자(Obsidian 실행)**:
  - Obsidian 데스크톱 `1.5.0` 이상과 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 플러그인
  - 볼트 안의 검색 CLI(기본 `scripts/ops/vault-semantic-search.mjs`)와 `PATH`에서 실행 가능한 Node.js(`노트 색인 갱신`에는 `20.6` 이상)
  - Qdrant HTTPS 주소와 `vault-notes` 읽기 전용 키(필요 시 Basic 계정)
- **개발·기여자(저장소 작업)**:
  - Node.js `26.15.1` 이상 및 `npm` (`package-lock.json` 기준 `npm ci`)
  - Git 및 Bash (Windows 환경에서는 Git Bash 사용, 상세 환경 준비는 `docs/05.operations/01.guides/0003-qa-cicd-workflow.md` 참고)

##### First Use

Start에서 BRAT으로 설치하고 연결 값을 넣은 뒤, Verify로 연결 및 개발·검증 명령을 확인하고, 문제가 있으면 Troubleshoot를 봅니다.

###### Start

1. Obsidian에서 BRAT을 설치하고 활성화합니다.
2. 명령 팔레트에서 `BRAT: Add a beta plugin for testing`을 실행하고 `buenhyden/vault-related-notes`를 입력합니다. 버전을 선택해야 하면 최신 릴리스를 고릅니다.
3. 설정 › 커뮤니티 플러그인에서 `Vault Related Notes`를 켭니다.
4. 설정 › Vault Related Notes에서 Qdrant HTTPS 주소, 컬렉션, 읽기 전용 키(및 필요한 경우 Basic 계정)를 입력합니다. 비워 두면 사용자 환경변수 `VAULT_SEARCH_QDRANT_URL`, `VAULT_SEARCH_COLLECTION`, `VAULT_RELATED_QDRANT_API_KEY`, `VAULT_SEARCH_QDRANT_BASIC_AUTH`를 사용합니다.
5. 검색 CLI가 기본 위치(`scripts/ops/vault-semantic-search.mjs`)가 아니면 `검색 CLI 경로`에 볼트 기준 상대 경로나 절대 경로를 입력합니다.

업데이트는 BRAT의 `Check for updates to all beta plugins`(또는 자동 업데이트)로 받습니다. 수동 사본에서 BRAT으로 전환할 때는 한 Vault에 실행 사본과 업데이트 관리자를 하나만 둡니다.

1. 이전 설정 파일에 비공개 Qdrant 주소가 들어 있다면 먼저 `VAULT_SEARCH_QDRANT_URL`로 옮기고 플러그인의 주소 필드를 비웁니다. Obsidian에서 Vault Related Notes를 비활성화한 뒤 기존 플러그인 폴더의 `main.js`, `manifest.json`, `styles.css`, `data.json`을 안전한 별도 위치에 복구용으로 백업합니다. 비밀은 `SecretStorage`에 두고 설정 파일이나 로그로 복사하지 않습니다.
2. 복구 사본을 확인한 뒤 기존 플러그인 폴더에서는 실행 자산 세 파일(`main.js`, `manifest.json`, `styles.css`)만 제거하고 BRAT에 `buenhyden/vault-related-notes`를 등록합니다. 플러그인 폴더와 `data.json`은 보존합니다.
3. 설정이 사라졌으면 백업한 `data.json`을 복원하고 플러그인을 활성화한 뒤 Obsidian을 다시 불러옵니다. `0.5.1` 이상에서는 기존의 유효한 HTTPS 주소를 `SecretStorage`에 보존하거나 같은 환경변수 주소를 확인한 뒤 설정 파일에서 지우며, 둘 다 불가능하면 기존 파일을 보존하고 다른 설정 저장도 보류합니다.
4. 설치된 `manifest.json`의 버전과 해당 GitHub Release 태그가 같은지 확인하고, 세 자산의 SHA-256을 릴리스와 비교합니다. `manifest.json`의 해시만 다르면 JSON 필드가 모두 같은지 확인합니다. 필드까지 다르거나 `main.js`·`styles.css`가 다르면 전환을 중단합니다. 마지막으로 연결 확인과 패널을 점검합니다.
5. 실패하면 플러그인을 비활성화하고 BRAT 등록을 해제해 덮어쓰기를 막은 뒤 백업한 세 자산과 필요한 `data.json`을 복원합니다. 한 번만 활성화하고 Obsidian을 다시 불러와 이전 버전·연결·패널을 확인합니다. 수동 사본으로 복구한 동안 BRAT에는 재등록하지 않으며, 이전 패널 색인용 쓰기 키는 복구 대상이 아닙니다.

###### 소비 계약과 현재 한계

플러그인은 blog-data `main`의 `c2a4a3183096fc8afb38771b40d00d43d82e3be7`에서 확인한 검색 CLI의 `query --json --limit 30 --vault <경로> -- <질의>`를 소비합니다. `-`로 시작하는 질의도 옵션이 아닌 검색어로 전달합니다. 종료 0이면 stdout은 Qdrant에 저장된 `path`, `title`, `heading`, `score`, `file_sha256`, `text`에 `source`를 붙인 JSON 배열입니다. CLI는 삭제·제외 노트를 숨기고 수정된 노트는 `source: changed`, `text: null`로 반환합니다. `0.5.1` 이상에서는 `current` 중 Vault 상대 Markdown 경로·유한 점수·SHA-256이 유효하고 표시 시점에 로컬 해시가 일치하는 결과만 보여 줍니다. 호환되지 않는 응답과 0이 아닌 종료는 검색 실패입니다(CLI 종료 2: 인자·설정 오류, 1: 실행 실패). stderr 경고는 결과가 일부 빠졌을 수 있음을 나타냅니다. CLI `query --provided`는 Wiki용 제공 규칙과 커밋된 `main` 원문을 별도로 대조하며, 패널과 플러그인 검색은 이 보장을 제공하지 않습니다.

이 소스의 패널은 Qdrant의 `path`, `title`, `heading`, `text`, `embed_contract`, `file_sha256` payload를 사용합니다. 열린 노트와 추천 노트의 현재 파일 해시를 색인과 대조하고 일치하지 않거나 파일이 없는 결과는 숨깁니다. 해시가 없는 이전 색인도 숨기므로 색인 갱신이 필요합니다. 로컬 파일 변경과 설정 변경은 패널 캐시를 비웁니다. 패널은 열린 노트에서 선택한 임베딩 계약과 같은 계약의 벡터만 추천하며, 새로 고침은 캐시를 비울 뿐 색인을 갱신하지 않습니다. 색인 갱신과 없어진 노트 정리는 설정의 `노트 색인 갱신`이나 터미널의 CLI `index`(`--prune`)로 합니다.

`노트 색인 갱신`은 `node --env-file=<환경 파일> <검색 CLI> index --vault=<경로>`를 실행합니다. 먼저 `--prune --dry-run`으로 개수를 확인하고, 사용자가 고르면 `--prune` 없이 또는 `--prune`과 함께 다시 실행합니다. 종료 0이면 stdout의 `files`, `skipped`, `deleted_paths`를 읽습니다. 환경 파일은 기본으로 볼트의 `.env`이며 `VAULT_SEARCH_QDRANT_URL`, `VAULT_SEARCH_OLLAMA_URL`, `VAULT_SEARCH_QDRANT_API_KEY`(쓰기 키)가 있어야 합니다. 이 실행에는 플러그인 설정값과 `VAULT_SEARCH_*` 사용자 환경변수를 넘기지 않으므로, 컬렉션·Basic 계정·모델·제외 목록을 쓰면 그 파일에 함께 둡니다. 본문이 없는 노트는 CLI가 저장하지 않아 매번 바뀐 노트로 셉니다. 노트가 하나도 없으면 멈추는 확인은 미리 보기에서만 하므로, 정리하기 전에 볼트 동기화가 끝났는지 확인합니다.

CLI는 `VAULT_SEARCH_QDRANT_URL`, `VAULT_SEARCH_COLLECTION`, 선택적인 `VAULT_SEARCH_QDRANT_BASIC_AUTH`, 로컬 `VAULT_SEARCH_OLLAMA_URL`, 선택적인 `VAULT_SEARCH_MODEL`을 사용합니다. 검색에는 `VAULT_SEARCH_QDRANT_READ_KEY`가 필요하며, 설정에 저장한 읽기 키나 `VAULT_RELATED_QDRANT_API_KEY`를 이 이름으로 전달합니다. 검색 자식 프로세스에는 명시한 읽기 설정과 Node 실행에 필요한 환경변수만 전달하므로 `VAULT_SEARCH_QDRANT_API_KEY`나 다른 상속 자격은 넘기지 않습니다. CLI의 기본 색인 범위는 `10_Inbox`, `20_ZK`, `30_PARA`이며 `VAULT_SEARCH_EXCLUDE`를 지정하지 않으면 `AGENTS.md`, `CLAUDE.md`를 제외합니다. 플러그인의 제외 설정은 표시만 제한하므로 양쪽을 일치시켜야 합니다. 개인 회고 묶음(`R-Personal-Briefing` 폴더)은 제외 설정이 비어 있어도 CLI와 플러그인이 항상 제외하며, 상위 폴더와 대소문자, 구분자(`/`, `\`)를 가리지 않습니다. 그 밖의 경로는 `/` 구분자를 쓰며 `\`로 적힌 경로를 변환하지 않고, 폴더 경계·파일명과 `*`, `?`, `**/` 패턴은 해당 CLI 버전의 `isExcluded` 의미를 따릅니다.

###### Verify

- **플러그인 동작 확인**: 설정의 `연결 확인` 버튼이 "연결됨: 읽기와 벡터 검색이 정상입니다"를, `의미 검색 확인` 버튼이 "의미 검색 정상"을 표시하고, 색인된 마크다운 노트를 열었을 때 관련 노트 패널(리본의 `network` 아이콘)이 목록·그래프를 보여 주면 정상입니다.
- **로컬 개발·검증(Node 26)**:

```bash
npm ci
bash scripts/harness/install-push-guard.sh  # 최초 1회: pre-commit/commit-msg/pre-push 훅 활성화
git config --local commit.template .gitmessage # 선택(권장): 로컬 커밋 메시지 템플릿 연결
npm run dev              # esbuild 개발 번들 감시(watch) 모드
npm run lint             # oxlint --deny-warnings (TS/JS 정적 린트, pre-commit 자동 실행)
npm run typecheck        # tsc --noEmit (TypeScript 7 타입 검사, pre-push 자동 실행)
npm run test:unit        # 순수 단위 시험 (코어 + PR 트리아지, 빌드 없음, pre-push 자동 실행)
npm run test:integration # esbuild 번들 후 main.js 통합 시험
npm run build            # typecheck 후 esbuild로 프로덕션 main.js 번들
npm test                 # build:bundle + tests/application/ 전체(단위 + 통합)
npm run test:coverage    # build:bundle + LCOV 커버리지 측정 (기준: src/core.ts 90%, 번들 main.js는 package.json의 coverageFloors)
npm run check            # 단일 원샷 풀 검증 (lint + typecheck + test:coverage, 중복 실행 없음)
```

- **거버넌스·CI/CD 검증**: 저장소 문서·계약·워크플로우 검사는 `bash scripts/ws.sh validate`(또는 변경 범위 기준 `bash scripts/ws.sh validate --profile changed --base HEAD --stage author`)로 실행합니다. PR CI(`main` 대상)에서는 앱 및 `.github/scripts/` 영향 변경에 한해 `pre-commit` job이 정적 검증(`lint`, `typecheck`)을, `test-coverage` job이 단일 빌드·테스트·커버리지 검증을 담당합니다. `contract-tests` job은 모든 PR에서 저장소 계약 테스트 전체를 실행합니다. 상세 절차는 Stage 05 운영 가이드(`docs/05.operations/01.guides/0003-qa-cicd-workflow.md`)와 [Workspace commands](./scripts/README.md)를 따릅니다.
- **플러그인 릴리스**: `manifest.json`과 `package.json`의 `version`을 동일하게 올려 `main`에 병합한 뒤, `v` 접두사 없는 동일 버전 태그(예: `0.5.2`)를 push합니다. 이 저장소의 유일한 릴리스 워크플로우인 `.github/workflows/plugin-release.yml`이 `main` 조상 여부·버전 일치·`lint-format`·`npm run lint`·`npm run typecheck`·`npm test`를 무캐시 클린 환경에서 검증한 뒤 `main.js`, `manifest.json`, `styles.css` 세 자산을 Draft GitHub Release에 올려 바이트 대조 후 공개합니다.

###### Troubleshoot

- "현재 노트와 일치하는 색인이 없습니다": 아직 색인되지 않았거나 색인 뒤 수정되었거나 색인 범위 밖·제외 대상입니다. 설정의 `노트 색인 갱신`으로 갱신합니다.
- "색인 갱신 실패": 이어지는 문구가 이유입니다. `set VAULT_SEARCH_OLLAMA_URL and VAULT_SEARCH_QDRANT_URL`이면 색인용 환경 파일에 두 주소 중 하나라도 없고, HTTP 401·403이면 그 파일의 Basic 계정이나 쓰기 키가 맞지 않습니다.
- "서버가 제한 시간 안에 요청을 끝내지 못했습니다": Qdrant 서버가 느린 상태입니다. 서버의 디스크와 부하를 확인하고, 컬렉션에 `embed_contract` 키워드 색인이 있는지 확인합니다.
- "로그인 페이지가 돌아왔습니다": Qdrant 주소가 사람용 로그인 경로입니다. 기계 접근 API 경로와 Basic 계정을 입력합니다.
- 의미 검색이 "…가 없습니다"로 실패: `검색 CLI 경로`가 가리키는 스크립트가 존재하지 않습니다.
- "Node를 실행하지 못했습니다": `Node 실행 파일` 설정에 `node` 실행 파일의 전체 경로를 입력합니다.
- 로컬 Git 훅 미동작·Windows 셸 경로 오류·CI 실패: Stage 05 운영 가이드(`docs/05.operations/01.guides/0003-qa-cicd-workflow.md`)의 Troubleshooting 절을 따릅니다.

#### Repository Map

##### Current Paths

최상위 디렉터리와 주요 파일의 역할은 아래 Documents 표가 안내합니다.

###### Documents

| Path | Purpose |
| --- | --- |
| `src/` | 플러그인 TypeScript 원본(`core.ts` 순수 로직·Qdrant/CLI 계약, `wiki.ts` Wiki API 계약, `main.ts` Obsidian UI·설정·패널) |
| `tests/` | 플러그인 단위·통합 시험(`tests/application/`)과 워크스페이스·워크플로우 계약 시험(`tests/template_contract/`) |
| `manifest.json`, `styles.css` | Obsidian 플러그인 manifest(`0.9.2`)와 패널 스타일시트(릴리스 자산; `main.js`는 빌드 산출물로 gitignore) |
| `package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs`, `.node-version`, `.python-version` | Node 26 npm 스크립트, 의존성 잠금(`esbuild`, `typescript`, `oxlint`, `obsidian`), 번들·타입 설정, Node·Python 버전 고정 |
| `.pre-commit-config.yaml`, `.cz.toml`, `.yamllint`, `.markdownlint-cli2.yaml`, `.ruff.toml`, `.shellcheckrc`, `.gitleaks.toml`, `bandit.yaml` | 로컬·CI 린트, 포맷, 시크릿 스캔, 커밋 컨벤션 설정 |
| `.github/` | 활성 GitHub Actions 워크플로우 6종(`ci-global`, `ci-security`, `pr-lint`, `plugin-release`, `labeler`, `stale`), PR 트리아지 헬퍼(`scripts/triage-pr-review.mjs`), `CODEOWNERS`, `labeler.yml`, PR/Issue 양식, `repository-surface.md` |
| `scripts/` | `ws.sh` 통합 진입점과 `validation/`, `qa/`, `setup/`, `docs/`, `harness/`, `lib/` 자동화 스크립트 |
| `AGENTS.md`, `CLAUDE.md`, 폴더별 `AGENTS.md` | 모든 AI provider용 루트 라우터 및 폴더별 역할 라우트 |
| `.agents/`, `.claude/`, `.codex/` | 공통 agent governance·role·skill·rule·hook(`.agents/`)과 Claude·Codex provider-native 투영 |
| `docs/00.workspace/` | 워크스페이스(W) 계층 공통 정책(CI/CD, Git 워크플로우, 문서 프로토콜, 품질·승인 경계), 제어 평면 아키텍처, 환경 준비 정본 |
| `docs/01.requirements/` | 제품 요구사항 패키지(`0001-project-intake.md`) |
| `docs/02.architecture/` | 아키텍처 결정 기록(ADR) |
| `docs/03.specs/` | Spec Package와 그 안의 Spec, Plan, Task, 검증 증거 (`0042-vault-related-notes-plugin/` 등) |
| `docs/05.operations/` | 운영 가이드(`01.guides/0003-qa-cicd-workflow.md`), 사건 기록 색인(`04.incidents/`) |
| `docs/90.references/` | research, audit, data 패키지의 비권위 참고 증거 |
| `docs/98.archive/` | 공식 `deprecated` 문서 보관 및 disposition catalog; 이전 본문은 Git 이력으로 복구 |
| `docs/99.templates/` | 문서 계약 정본(`registry.json`)과 재사용 문서 템플릿 |
| `CONTRIBUTING.md`, `CHANGELOG.md`, `DESIGN.md`, `LICENSE`, `.env.example`, `.project-template.json` | 기여 안내, 릴리스 이력, 디자인 시스템, MIT 라이선스, 읽기 전용 환경변수 템플릿, 파생 저장소 모드 선언 |
| `.workspace/**`, `.workspace-env/**` | repo-support 임시 작업 공간 및 로컬 고정 검증 도구 환경(gitignore) |

###### Canonical Entry Points

정본 정책의 진입점은 루트 [AGENTS.md](./AGENTS.md) 라우터, [`.agents/`](./.agents/README.md), 그리고 [Documentation hub](./docs/README.md)(Stage 00 정책 `docs/00.workspace/README.md`)이며, 문서 계약의 기계 판독 정본은 `docs/99.templates/registry.json`입니다. 시작 절차는 Getting Started가, 현행 문서는 Support의 Related Documentation이, 유지 책임은 Owners가 안내합니다.

##### Owners

각 디렉터리의 소유 역할은 해당 폴더에 `AGENTS.md`가 있으면 그 Instruction Precedence가, 없으면 [정규 역할](./.agents/roles/README.md)의 Allowed Changes가 정하며, 위 Documents 표는 그 정본을 복제하지 않습니다. 이 README의 유지 책임은 front matter의 `owner`인 `Project Maintainers`에 있습니다.

#### Support

##### Help

플러그인 오류, 개발·CI/CD 문제, 문서 개선 요청은 위 Troubleshoot와 Stage 05 운영 가이드(`docs/05.operations/01.guides/0003-qa-cicd-workflow.md`)를 먼저 확인한 뒤, 실제 입력과 관찰 결과를 포함해 소유 Spec Task 또는 GitHub Issue/PR로 전달합니다. 보안 취약점은 [SECURITY.md](./.github/SECURITY.md)의 비공개 보고 절차를 따릅니다.

##### Related Documentation

이 README는 저장소를 안내할 뿐이며, 정책 규범(`docs/00.workspace/README.md`)이나 작업 승인·인수 책임을 대체하지 않습니다. 실제 로컬·CI 실행 결과는 PR 본문이나 소유 Spec Task에 기록합니다.

- [Workspace agent router](./AGENTS.md)
- [Contributing guide](./CONTRIBUTING.md)
- [Documentation hub](./docs/README.md)
- [Common agent governance](./.agents/README.md)
- [GitHub repository surface](./.github/repository-surface.md)
- Requirements hub (`docs/01.requirements/README.md`)
- Architecture hub (`docs/02.architecture/README.md`)
- Spec Packages (`docs/03.specs/README.md`)
- Operations hub (`docs/05.operations/README.md`, QA 및 CI/CD 운영 가이드: `docs/05.operations/01.guides/0003-qa-cicd-workflow.md`)
- Supporting reference evidence (`docs/90.references/README.md`)
- Template Catalog (`docs/99.templates/README.md`)
- [Workspace commands](./scripts/README.md)
- [Test surface](./tests/README.md) (플러그인 시험: `tests/application/README.md`)
- [Evaluation surface](./.agents/evaluations/README.md)
- [Design system](./DESIGN.md)
- [Obsidian BRAT](https://github.com/TfTHacker/obsidian42-brat): 플러그인 설치와 업데이트에 쓰는 커뮤니티 클라이언트
