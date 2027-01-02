---
title: "GitHub 저장소 거버넌스"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0005"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# GitHub 저장소 거버넌스

## 1. PR 분류, 코드 소유권 및 보호 환경

- **PR 자동 분류**: `.github/workflows/labeler.yml`은 신뢰된 base SHA에서 `.github/scripts/triage-pr-review.mjs`만 체크아웃해 PR 크기(`size/XS`~`size/XL`, `package-lock.json` 제외)와 고위험 표면(`review/high-risk`: `src/*.ts`, `.agents/**`, `.github/**`, `.githooks/**`, `docs/00.workspace/03.process/**`, `docs/00.workspace/04.quality/**`)을 자동 라벨링합니다.
- **코드 소유권 (`.github/CODEOWNERS`)**: 플러그인 보안 경계(`src/wiki.ts`), 매니페스트, 가드레일(`.oxlintrc.json`, `.gitleaks.toml`), 워크플로, `.githooks/`, Stage 00/99 정책은 명시적 소유자 리뷰 대상입니다.
- **릴리스 보호 환경**: `.github/workflows/plugin-release.yml`은 GitHub Protected Environment(`environment: release`)에서 실행되며 `main` 조상 커밋 확인, SemVer 일치 검증, BRAT 자산 무결성 다운로드 비교를 거쳐 게시합니다.

## 2. 의존성 및 저장소 설정 변경 통제

- `gh repo edit`, `git remote` 변경, 릴리스 태그(`git tag`, `gh release`)는 명시적 사용자 승인(`Require Approval`)이 필요합니다.
- `.github/dependabot.yml`은 주간 쿨다운과 R1 `high`/`critical` 0일 보안 우회(`security_automerge: false`)를 결합합니다.
