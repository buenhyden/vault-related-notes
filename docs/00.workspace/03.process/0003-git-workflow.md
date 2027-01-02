---
title: "Git 브랜치·워크트리·커밋 및 자율 병합 워크플로"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0004"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Git 브랜치·워크트리·커밋 및 자율 병합 워크플로

## 1. 브랜치 및 워크트리 모델 (`github-flow`)

- **기본 보호 브랜치**: `main` (직접 커밋·직접 푸시·강제 푸시·`--admin` 병합 영구 금지 — `R2`, `R10`, `R18`, `R20`, `R22`).
- **작업 브랜치 및 격리 워크트리**: 모든 변경은 피처 브랜치(`feat/*`, `fix/*`, `docs/*`, `chore/*`) 또는 독립 `.worktrees/<task>`에서 수행하며, 병렬 에이전트 작업은 `max_parallel_agents: 4` 이내에서 별도 워크트리로 격리합니다.
- **커밋 메시지 규격**: Conventional Commits(`feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert(scope): summary`, 100자 이하)를 `.githooks/commit-msg` 및 `pr-lint.yml`이 자동 검증합니다. `--no-verify`는 영구 금지(`Hard Deny`)입니다.

## 2. 고자율 Git 운용 및 `Guarded Autonomous Merge` (`R14`)

- 일상 작업(`git commit`, 비강제 `git push`, `gh pr create`/`edit`/`review`)은 승인 대기 없이 자율 수행합니다.
- **자율 PR 병합 4대 필수 게이트**(`.github/scripts/guarded-merge-check.mjs`):
  1. 로컬 `npm run verify:fast` 통과
  2. 독립 검수(`code-reviewer` + `evaluator-gate.mjs` `anti_tamper`) `VERDICT: PASS`
  3. 원격 CI 필수 체크 전원 통과
  4. 병합 충돌 `0`건 (`--admin` 우회 영구 금지)
- 실제 병합 권한은 사용자 위임 및 [Approval Boundaries](../04.quality/0001-approval-boundaries.md) 범위 내에서만 행사합니다.

## 관련 문서

- [Approval Boundaries](../04.quality/0001-approval-boundaries.md)
- [GitHub 저장소 거버넌스](./0004-github-repository-governance.md)
