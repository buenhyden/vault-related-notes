# Pull Request / 제출된 변경 사항

> **Warning**: Your PR Title MUST follow the **Conventional Commits** format (`feat:`, `fix:`, `docs:`, etc.) as mandated by `docs/00.workspace/03.process/0003-git-workflow.md`!
> **주의**: PR 제목은 반드시 **Conventional Commits** 형식을 따라야 합니다.

## Related Spec Package / 관련 Spec 패키지

- **Spec Package (Spec 패키지):** [Link to `docs/03.specs/####-*/spec.md` or N/A]
- **Reduced-Package Rationale (if applicable / 해당 시):** N/A — governance/docs-only; evidence: [link to change evidence]
- **Issue (optional when known/available / 이슈, 확인 가능한 경우):** Resolves #

## Change Type / 변경 유형

- [ ] Feature (기능 추가)
- [ ] Bug fix (버그 수정)
- [ ] Refactor (리팩토링)
- [ ] Documentation (문서화)
- [ ] Test (테스트)
- [ ] CI/CD (CI/CD 및 workflow)
- [ ] Chore (정리 및 유지보수)
- [ ] Operations / Guide / Runbook (운영 및 가이드·런북)

## Description / 변경 상세

[Describe what changed and why. Keep PRs focused (recommended <= 400 effective diff lines; explain if larger).]
[변경 내용과 이유를 설명해 주세요. 권장 PR 크기는 lockfile 제외 400줄 이하입니다.]

## Breaking Changes / 주요 변경 및 영향

- [ ] No breaking changes (준거성 유지)
- [ ] Breaking changes included (호환성 변경 포함)

[If breaking, describe migration path and impact / 호환성 변경 시 마이그레이션 경로 기재]

## Code Review Focus / 코드 리뷰 집중 항목

> Formatting (`final-index-style`, `ruff-format`), lint (`oxlint`, `yamllint`, `markdownlint-cli2`, `shellcheck`, `actionlint`, `zizmor`), typecheck, unit/integration tests, 90% coverage, and secret scans are enforced automatically. Reviewers focus on design, security invariants, edge cases, and maintainability.

- **Review Risk (`docs/00.workspace/04.quality/0005-quality-standards.md` §4):** `[low / medium / high]`
- **Review Route & Verdict:** `[self-check | read-only code-reviewer | sole_owner_review=direct; model_inference=none]` → `[approve / request-changes / reject]`
- **Plugin Security Invariants (check when `src/` or `tests/application/` changed; mark N/A otherwise):**
  - [ ] Read-only Qdrant key only — no write/admin key read or forwarded to child processes
  - [ ] Qdrant URL & credentials live only in Obsidian `SecretStorage` or user environment (never `data.json`)
  - [ ] `file_sha256` current-file verification and cache invalidation preserved
  - [ ] No network calls outside configured Qdrant HTTPS endpoint and local search CLI
- **Design & Maintainability:**
  - [ ] Diff stays within approved scope and adds/updates failure-boundary tests for changed behavior

## Validation Evidence / 검증 증거

List exact commands used and outcome. (실행한 명령어와 결과물을 기재해 주세요).
Classify evidence as local command output, hosted workflow run, repository settings/API evidence, derived-project activation evidence, or human approval evidence. Do not cite local validation as proof of branch protection, required checks, CODEOWNERS enforcement, or GitHub environments. (증거 유형을 구분하고, 로컬 검증을 GitHub 서버 측 설정 증거로 대체하지 마세요.)
For an active implementation stack, state the declared coverage threshold, product risk and baseline used to choose it, measurement environment, artifact, and observed result. (활성 구현 스택은 선언한 커버리지 기준과 제품 위험·기준선·측정 환경·산출물·실측 결과를 기록하세요.)

```bash
# Plugin changes (single-pass lint + typecheck + bundle + tests + LCOV; enforce 90% via check-coverage.sh):
# npm run check
# COVERAGE_THRESHOLD=90 bash .github/checks/check-coverage.sh coverage/lcov.info
# Governance/docs/CI changes:
# bash scripts/ws.sh validate --profile changed --base HEAD --stage author
```

## Harness Impact / 하네스 영향

- [ ] No agent runtime or harness surface changed
- [ ] `.agents/governance/harness-library.md` changed
- [ ] `.agents/rules/**` changed
- [ ] `.claude/**` changed
- [ ] `.codex/**` changed
- [ ] `scripts/harness/**` changed
- [ ] `scripts/validation/**` changed
- [ ] `.github/workflows/**` changed

If any harness surface changed, list the applicable checks, their exact inputs,
results, and the review its Review risk requires. An observed `full` run already includes runtime
contracts; cite that leaf instead of running it again on the same input. Refresh
affected evidence when source, index, history, configuration, or trust changes.

## Risk Assessment / 리스크 평가

- **Rollback Plan (롤백 계획)**: [Describe rollback or mitigation; Risk tier is recorded in **Review Risk** above / 장애 시 복구 계획 기재 (위험 등급은 상단 Review Risk 참조)]

## Validations / 필수 체크리스트

- [ ] I have followed `AGENTS.md` and `docs/00.workspace/03.process/0003-git-workflow.md`. (에이전트/PR 거버넌스를 읽고 준수함)
- [ ] My code strictly follows the governing Spec Package (or recorded reduced-package rationale). (적용되는 Spec 패키지 또는 축약 사유를 따름)
- [ ] Documentation has been added/updated utilizing the `docs/99.templates/` folder (if applicable). (템플릿을 사용하여 문서를 최신화함)
- [ ] If this is an incomplete but valuable checkpoint, WIP state is recorded in the PR description or owning Spec Package Task. (미완료 체크포인트인 경우 WIP 상태를 PR 설명 또는 owning Spec Package Task에 기록함)
- [ ] **Commit Standard**: My Pull Request title uses Conventional Commits format. (PR 제목 형식을 준수함)
- [ ] I have run tests locally. (로컬 테스트를 통과함)
- [ ] **Conditional Test Coverage:** Pull requests affecting an active implementation stack must meet the project's declared coverage threshold; ordinary document-only changes report N/A. The base template reports N/A when no active stack manifest is present. (활성 구현 스택에 영향을 주는 PR은 프로젝트가 선언한 커버리지 기준을 충족하며, 일반 문서 전용 변경과 구현 스택이 없는 기본 템플릿은 N/A로 기록)
- [ ] **Semantic Review:** Applicable automated checks and the review the Task's Review risk requires satisfy Quality Standards; `high` requires an independent read-only review or the documented sole-owner direct review. Record reviewed inputs, results, findings and verdict in the owning Task. (해당 자동 검사와 위험도에 맞는 검토를 완료하고 결과를 기록함. 고위험은 독립 검토 또는 문서화된 1인 소유자의 직접 검토가 필요함)
- [ ] **Human Merge Authorization:** An authorized human must authorize the merge; the sole maintainer may authorize their own PR under Git Workflow. Agent or automated review output does not itself authorize integration. (권한 있는 사람이 머지를 승인함. 1인 유지관리자는 Git Workflow에 따라 자신의 PR을 승인할 수 있음)
- [ ] No secrets or credentials are included in this PR. (명시적인 토큰이나 비밀번호가 포함되지 않음)
- [ ] If operational behavior changed, guide/runbook updates were added under `docs/05.operations/01.guides/` or `docs/05.operations/03.runbooks/`. (운영 변경 시 가이드·런북을 업데이트함)
