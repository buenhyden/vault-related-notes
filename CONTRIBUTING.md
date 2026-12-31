# Contributing

> 이 저장소에 기여하는 방법을 안내합니다. 상세 거버넌스 규칙은 `.agents/` 에 있습니다.

## Quick Start

1. **워크스페이스 규칙 숙지**: [`AGENTS.md`](./AGENTS.md) 와 [`.agents/governance/bootstrap.md`](.agents/governance/bootstrap.md) 를 먼저 읽으세요.
2. **로컬 Git 훅 및 커밋 템플릿 활성화**: 클론 직후 `bash scripts/harness/install-push-guard.sh`와 `git config --local commit.template .gitmessage`를 실행해 `pre-commit`, `commit-msg`, `pre-push`, `pre-push.legacy` 훅과 커밋 템플릿을 활성화하세요. 설치 상태는 `bash scripts/ws.sh setup` 으로 확인합니다.
3. **브랜치 생성**: `main` 브랜치에서 [Git Workflow](docs/00.workspace/03.process/0003-git-workflow.md)가 정한 작업 설명형 브랜치(`feat/`, `fix/`, `refactor/`, `docs/`, `chore/`, `ci/` 등)를 만듭니다.
4. **변경 구현**: 비사소한 변경은 `docs/03.specs/####-*/` package에서 Spec, Plan, Task와 선택적 native contract를 함께 관리합니다.
5. **로컬 검증**:
   - 플러그인·`.github/scripts/` 변경 시: 개발 중에는 `npm run format`(모양 자동 정리), `npm run lint` (`oxfmt --check` + `oxlint`), `npm run typecheck`, `npm run test:unit` (순수 단위, 빌드 불필요), `npm run test:integration` (번들 통합)을 선택 실행하고, PR 전 전체 검증은 중복 없는 단일 원샷 **`npm run check`** (`lint` + `typecheck` + `test:coverage`)로 실행합니다.
   - 문서/거버넌스/CI 변경 시: `bash scripts/ws.sh validate --profile changed --base HEAD --stage author` (영향 범위를 한정할 수 없을 때만 `bash scripts/ws.sh validate`)
   - 커밋(`pre-commit`: 위생·시크릿·문서 린트·`plugin-lint` `oxfmt`+`oxlint`·Python `ruff-check`+`ty`·`validate-docs-schema`)·메시지(`commit-msg`)·푸시(`pre-push`: `main` 직접 push 차단·`plugin-pre-push` `typecheck`+`test:unit`) 검증은 설치된 Git 훅이 자동으로 수행합니다([Quality Standards](docs/00.workspace/04.quality/0005-quality-standards.md)). 모든 Spec Package를 평가하는 `doc-readiness`와 `lifecycle-corpus`는 커밋에서 돌지 않으므로, Spec Package를 고쳤다면 push 전에 `python3 scripts/validation/readiness.py doc-readiness`와 `python3 scripts/validation/documents.py lifecycle`을 실행하세요.
6. **PR 제출**: `.github/PULL_REQUEST_TEMPLATE.md` 의 모든 항목을 채워 `main` 대상으로 PR을 엽니다.

## Branch Strategy

```
main                ← product integration & release branch (PR-only merge)
  ├─ feat/<slug>
  ├─ fix/<slug>
  ├─ refactor/<slug>
  ├─ docs/<slug>
  ├─ chore/<slug>
  ├─ ci/<slug>
  └─ hotfix/<slug>
```

- `main` 에는 직접 push 금지 — PR-only (로컬 `pre-push` 가드가 직접 push·삭제를 차단합니다).
- 릴리스는 `manifest.json` 및 `package.json` 버전을 갱신해 `main` 에 병합한 뒤, `v` 접두사 없는 동일 버전 태그(예: `0.5.2`)를 push하면 `.github/workflows/plugin-release.yml` 이 `lint-format`, `npm run lint`, `npm run typecheck`, `npm test` 및 3개 자산 바이트 대조 검증 후 GitHub Release를 게시합니다.
- 브랜치 상세 규칙: [`docs/00.workspace/03.process/0003-git-workflow.md`](docs/00.workspace/03.process/0003-git-workflow.md)

## Commit Convention

[Conventional Commits](https://www.conventionalcommits.org/) 형식을 사용합니다.

```
<type>(<scope>): <subject>

<body — what and why>
```

허용 타입과 상세 규칙은 [Git Workflow](docs/00.workspace/03.process/0003-git-workflow.md)가 소유합니다.

1 commit = 1 logical change. 커밋 본문(body)에 변경 이유와 실제 검증 결과를 기재하세요.

## Pull Request Rules

- `.github/PULL_REQUEST_TEMPLATE.md` 의 모든 섹션(특히 **Code Review Focus**, **Validation Evidence**, **Risk Assessment**)을 완성하세요.
- 검증 명령어와 출력 결과를 **Validation Evidence** 섹션에 붙여넣으세요.
- PR 제목도 Conventional Commits 형식을 따릅니다.
- 비사소한 비-문서 변경은 먼저 owning `docs/03.specs/####-*/` package와 승인된 Plan을 준비하세요.

## Code Review Guidelines

- **자동화 vs 사람 리뷰 역할 분리**: 포맷팅(`final-index-style`, `ruff-format`, `oxfmt`, `.editorconfig`), 린트(`oxlint`, `ruff-check`, `yamllint`, `markdownlint-cli2`, `shellcheck`, `actionlint`, `zizmor`), 타입 검사(`tsc`, `ty`), 단위/통합 테스트·커버리지(`src/core.ts` 90%, 번들 `main.js`는 `package.json`의 `coverageFloors`)·버전 동기화, 시크릿 스캔(`gitleaks`), Python 보안 검사(`ruff-check`), 커밋·PR 제목 규격(`cz`)은 로컬 훅과 PR CI가 자동 강제합니다. 리뷰어는 **설계·범위 정합성, 플러그인 보안 불변량(읽기 전용 Wiki 토큰·`SecretStorage` 전용·`content_sha256` 비교·허용 외 네트워크 금지), 경계 조건·실패 테스트, 유지보수성**에 집중합니다.
- **권장 PR 크기 및 자동 트리아지**: lockfile을 제외한 유효 변경 라인 **400줄 이하(`size/XS`~`size/M`)**를 권장합니다. PR 생성·갱신 시 `.github/workflows/labeler.yml`의 `triage` job이 경로 라벨, 크기 라벨(`size/XS`~`size/XL`), 고위험 표면 라벨(`review/high-risk`)과 Job Summary를 자동 부여합니다. `size/L`/`size/XL` PR은 분할을 검토하거나 단일 유지 사유를 PR 본문에 기재하세요.
- **위험 등급별 리뷰 기준**([Quality Standards](docs/00.workspace/04.quality/0005-quality-standards.md) §4):
  - `low`: 자동 체크 통과 + 작성자 셀프 디프 확인
  - `medium`: 자동 체크 통과 + 기준 대조 리뷰
  - `high` (보안·권한·시크릿·CI 신뢰·배포·승인·리뷰 절차를 바꾸는 변경. `review/high-risk` 라벨이 붙는 경로의 정본은 [`triage-pr-review.mjs`](.github/scripts/triage-pr-review.mjs)이며, 라벨은 보조 신호이므로 라벨이 없어도 작성자가 등급을 판단합니다): 자동 체크 통과 + 독립 read-only `code-reviewer` 리뷰 또는 1인 유지관리자 직접 리뷰(`sole_owner_review=direct; model_inference=none`)
- **병합 방식**: Spec Package를 바꾸거나 Task가 커밋을 인용하는 PR은 merge commit, 그 밖의 PR(의존성 업데이트, 작은 수정 등)은 squash로 병합합니다([Git Workflow](docs/00.workspace/03.process/0003-git-workflow.md) §4).
- **병합 조건**: GitHub `main` 브랜치 보호의 필수 상태 체크 3종(`CI Result / selected checks`, `Local security and secret checks`, `lint-pr`) PASS, 미해결 리뷰 대화 0건, 권한 있는 사람의 병합 승인(`--admin` 금지). 팀 확장 시 `CODEOWNERS`의 제품·거버넌스·인프라 섹션별 소유자를 분리하고 `require_code_owner_reviews: true`로 전환합니다.

## Documentation Standards

- 새 lifecycle 문서(01, 02, 03, 05, 90)는 `docs/99.templates/registry.json`에서 profile과 form을 먼저 확인해야 합니다.
- SDLC transitions: [SDLC Gates](docs/00.workspace/03.process/0006-sdlc-gates.md)
- 다이어그램: 플러그인 수명주기·데이터 흐름·배포 흐름을 바꾸는 변경은 같은 커밋에서 해당 문서의 `DIAGRAM:START` 주석(원본 Mermaid)과 `docs/00.workspace/02.architecture/03.diagrams/<id>.svg`를 함께 갱신하세요. SVG의 `data-mermaid`에는 원본의 해시를 적습니다(검사가 값을 알려 줍니다). SVG만 고치지 않습니다. 그림의 목록은 [현재 아키텍처](docs/00.workspace/02.architecture/README.md)에 있고, 규칙은 문서 프로토콜 R82가 소유합니다.
- 문서 프로토콜: [`docs/00.workspace/03.process/0002-documentation-protocol.md`](docs/00.workspace/03.process/0002-documentation-protocol.md)

## Governance References

| 문서                                                                                                                     | 역할                                                   |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| [`AGENTS.md`](./AGENTS.md)                                                                                               | 모든 provider의 공통 진입점; 폴더별 `AGENTS.md`로 라우팅 |
| [`docs/00.workspace/03.process/0003-git-workflow.md`](docs/00.workspace/03.process/0003-git-workflow.md)                     | 브랜치·커밋·PR 상세 규칙                               |
| [`docs/00.workspace/04.quality/0005-quality-standards.md`](docs/00.workspace/04.quality/0005-quality-standards.md)           | 코드 품질·테스트·커버리지 기준                         |
| [`docs/00.workspace/03.process/0002-documentation-protocol.md`](docs/00.workspace/03.process/0002-documentation-protocol.md) | 문서 작성·언어·링크 규칙                               |
| [`docs/00.workspace/03.process/0006-sdlc-gates.md`](docs/00.workspace/03.process/0006-sdlc-gates.md)                 | lifecycle 입력·승인·handoff·증거 기준                  |
| [`.agents/roles/README.md`](.agents/roles/README.md)                               | 역할별 ownership과 handoff 경계                        |
| `docs/05.operations/README.md` | 운영 스테이지 라우터. 신규 기여자·파생 프로젝트 온보딩 가이드가 있으면 이 라우터가 안내합니다 |

## For New Projects (Derived Repositories)

이 템플릿을 클론한 파생 프로젝트는 `docs/00.workspace/03.process/0005-project-initialization-intake.md` 에서
product/software 및 stack intake를 먼저 완료한 뒤 기여 절차를 프로젝트에 맞게 조정하세요.

파생 프로젝트 초기화: [`docs/00.workspace/03.process/0005-project-initialization-intake.md`](docs/00.workspace/03.process/0005-project-initialization-intake.md)
