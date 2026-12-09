---
title: "Vault Related Notes Plugin Migration"
version: "1.0.1"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-10"
layer: "specs"
artifact_id: "SPEC-0042-TSK-0001"
parent_ids: ["SPEC-0042-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Vault Related Notes Plugin Migration

## 문서 개요

### 목적과 독자

This Task records the execution, evidence and acceptance of [SPEC-0042](../spec.md). The project owner reads it for status and evidence.

### 책임과 적용 범위

It is the single execution record for WU1, WU2 and WU3 of the [Plan](../plan.md).

## 내용 계약

### 입력과 전제

The project owner's instruction of 2026-12-09 directed this migration: convert the repository into a derived project, move the plugin with its history, convert it to TypeScript and esbuild with tests that fix 0.4.0, add the `검색 CLI 경로` setting, and publish tagged releases for BRAT, working on `feat/bootstrap-vault-related-notes` without pushing to `main`.

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 to AC-0005 through the Plan's Work Units.

##### Inputs and Authority

###### Ownership

Frontend Engineer owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |
| Final candidate | `586a0fd2feb67284da110ffdb55c2c26eef5e7b5` | Merge of PR #1 into `main` |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0042 | draft->approved | Project owner, 2026-12-09: proceed Requirement, then Spec, then implementation for the plugin migration | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0042-vault-related-notes-plugin/01.tasks/tsk-0001-plugin-migration.md |
| SPEC-0042-PLAN-0001 | draft->approved | Project owner, 2026-12-09: proceed Requirement, then Spec, then implementation for the plugin migration | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0042-vault-related-notes-plugin/01.tasks/tsk-0001-plugin-migration.md |

#### Execution Log

##### Work Performed

2026-12-09: the Spec, Plan and this Task were drafted. Before them, under the same instruction, the template was changed for Windows and the owner's later decisions (commits `13375e4`, `ac71aa4`, `4fae722`, `d4a40bb`), bootstrap ran (`1b55636`) and REQ-0001 was approved (`d3ce417`).

2026-12-09, WU1: activated the npm stack (`package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs`, `/main.js` ignored as build output) with exact devDependencies `esbuild` 0.28.2, `typescript` 7.0.2, `obsidian` 1.16.0 and `@types/node` 26.6.11; prettier is not added, by the owner's decision.

2026-12-09, WU1: merged the plugin history extracted from blog-data dev `cd5005ab93` with `git filter-repo` (merge `f88826a`, 14 original commits from 0.1.0 to 0.4.0; the history held no secret).

2026-12-09, WU2: `git mv src/main.js src/main.ts`; split the logic with no Obsidian import into `src/core.ts` and kept the views in `src/main.ts`, keeping every 0.4.0 string and branch. Added `cliPath` (`검색 CLI 경로`) with `core.cliScript`: blank means `scripts/ops/vault-semantic-search.mjs`, relative is joined to the vault root, absolute is used as given; a missing script fails the search with the resolved path. The Qdrant address placeholder now reads `https://qdrant.example.com` instead of a private host name. The test imports `src/core.ts` directly (Node type stripping); the exclusion parity case compares against a table captured from blog-data's `isExcluded`, because that CLI is not in this repository; two cases are new: the CLI path and loading the built `main.js` with a stub `obsidian` module. `manifest.json` and `package.json` move to 0.5.0, and the manifest author to buenhyden.

2026-12-09, WU3: added `.github/workflows/plugin-release.yml` (on a tag `[0-9]+.[0-9]+.[0-9]+`: refuse a tag that differs from `manifest.json` or `package.json`, `npm ci --ignore-scripts`, build, test, then `gh release create` with `main.js`, `manifest.json` and `styles.css`; GitHub-hosted `ubuntu-latest`, actions pinned by commit). Rewrote the root README's Purpose and Getting Started for the plugin: BRAT installation and updates, settings, development and release steps, troubleshooting.

2026-12-09, review: an independent read-only review compared `src/` with 0.4.0 `main.js` and found the port equal apart from the intended changes, with no secret-handling regression. Applied its findings: the missing-CLI message names the configured value (or the default) instead of the resolved local path, the parity table's comment says it does not follow later CLI changes, and the release workflow refuses a tag whose commit is not on `main` (checkout with full history, `git merge-base --is-ancestor HEAD origin/main`). Kept as reviewed: the bundle test skips when `main.js` is absent (CI builds first) and admits `node:` built-ins the port needs.

2026-12-09, template regression: the template contract suite (`contract-tests`, a `template_only` leaf, so not a validation obligation in this derived workspace) ran in WSL Ubuntu at the original `faa312a` (2490 tests, 319 failures from missing local tools and the squashed maintenance history) and at `4fae722`, the last commit before bootstrap (2440 tests, 300 failures). Compared by test name, `4fae722` added four failures: two lease tests that relied on the removed file locks, and two tests that pinned the old leaf argv; `397ee15` removes the former and updates the latter to the new contract. After bootstrap the suite also fails its template-mode cases by design. On Windows the suite was stopped part-way; most failing cases there build POSIX fixtures (symlinks, chmod, `/bin/sh` stubs) and are not ported.

2026-12-09, delivery: the history merge was rebuilt before the first push because the repository is public and blog-data is private. The extracted plugin history now reads `qdrant.example.com` and `ollama.example.com` instead of the private host names, and its commit messages carry no `Claude-Session` lines; the merge and every later commit were recreated with the same trees, messages and authors (this Task's commit references were mapped to the new hashes). Pushed `feat/bootstrap-vault-related-notes` and opened PR #1.

2026-12-09, CI: PR #1's template jobs waited for self-hosted `project-template-*` runners that this repository does not have. By the owner's decision every workflow job now runs on `ubuntu-latest` (`.github/actionlint.yaml` declares no self-hosted label; `.github/repository-surface.md` and `test_ci_boundaries.py` follow). The active-stack verifier and coverage jobs install Node 26. `npm run test:coverage` writes `coverage/lcov.info` for `src/**`; the declared threshold is 90% line coverage (measured 100% for `src/core.ts`; `src/main.ts` holds the Obsidian views and is exercised only through the bundle-load case), and a repository variable `COVERAGE_THRESHOLD` overrides it.

2026-12-09, delivery: PR #1 passed every hosted check on `ubuntu-latest` (Pre-commit, Test Coverage, CI Result, Security, lint-pr, GitGuardian) after the lifecycle replay learned to skip imported commits that never carried the Registry (`a39c0fc`), and merged into `main` as merge commit `586a0fd` to keep the plugin history. The tag `0.5.0` on `main` ran Plugin Release run `48311606485`, which published <https://github.com/buenhyden/vault-related-notes/releases/tag/0.5.0> with `main.js`, `manifest.json` and `styles.css`. An installation through BRAT was not observed in this session.

##### Blockers and Decisions

2026-12-09: the project owner's instruction to proceed Requirement, Spec, then implementation approves SPEC-0042, its Plan and ADR-0029 for the stated scope; this Task moves to ready.

2026-12-09: the project owner directed the Task's completion through a PR ("Task 완료 처리 PR 올리고 병합"), which accepts AC-0001 to AC-0005 on the recorded evidence.

2026-12-09: the project owner directed push, PR, merge and the 0.5.0 release, chose to scrub the private host names and session URLs from the published history, and chose GitHub-hosted runners over merging without hosted checks.

2026-12-09, project owner decisions: run bootstrap natively on Windows by making the template work on Linux, Windows and macOS; remove fcntl locking, prettier and detect-secrets from this repository.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU2 | automated | Work branch, TypeScript core | Node 26.13.1 | `npm test` | 1 | NOT_RUN | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0001; AC-0002; AC-0004 | WU2 | automated | Work branch `f88826a` plus the WU2 worktree, after `npm run build` | Node 26.13.1, npm 11.20.0, Windows | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0001 |
| EVD-0003 | AC-0002; AC-0004 | WU2 | automated | Work branch `f88826a` plus the WU2 worktree, with `cliScript` forced to the default, then with the write-key removal deleted, each restored | Node 26.13.1, Windows | `npm test` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0004 | AC-0001 | WU2 | automated | Work branch `f88826a` plus the WU2 worktree | Node 26.13.1, npm 11.20.0, TypeScript 7.0.2, esbuild 0.28.2, Windows | `npm run build` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0005 | AC-0003 | WU3 | automated | Work branch `1eb617d` plus the WU3 worktree | Python 3.12.11 validation venv, Windows | `python3 scripts/validation/delivery.py workflows` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0006 | AC-0005 | WU1 | automated | Work branch `1eb617d` | Git for Windows | `git log --follow --oneline -- src/main.ts` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0007 | AC-0001; AC-0002; AC-0004 | WU2 | automated | Work branch `f61a363` plus the review fixes, after `npm run build` | Node 26.13.1, npm 11.20.0, Windows | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0008 | AC-0003 | WU3 | automated | Work branch `f61a363` plus the review fixes | Python 3.12.11 validation venv, Windows | `python3 scripts/validation/delivery.py workflows` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0009 | AC-0001; AC-0002; AC-0004 | WU2 | review | `src/`, tests, build and release workflow at `f61a363` against blog-data 0.4.0 `main.js` | independent read-only reviewer | review | n/a | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0010 | AC-0001; AC-0002; AC-0004 | WU2 | automated | Work branch `397ee15`, after `npm ci` and `npm run build` | Node 26.13.1, npm 11.20.0, Windows | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0011 | AC-0003 | WU3 | automated | Work branch `397ee15` | Python 3.12.11 validation venv, markdownlint-cli2 0.23.0, shellcheck 0.11.0, Windows Git Bash | `bash scripts/ws.sh validate` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0012 | AC-0001 | WU2 | automated | Work branch `4505d0a` plus the CI worktree | Node 26.13.1, Windows | `npm run test:coverage` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0013 | AC-0003 | WU3 | automated | Work branch `4505d0a` plus the CI worktree | Python 3.12.11 validation venv, Windows | `python3 scripts/validation/delivery.py workflows` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0014 | AC-0001; AC-0004 | WU2 | automated | PR #1 head `a39c0fc`, hosted checks on `ubuntu-latest` | GitHub Actions, gh CLI | `gh pr checks 1` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0015 | AC-0003 | WU3 | automated | Tag `0.5.0` on `main` `586a0fd`, Plugin Release run `48311606485` | GitHub Actions, gh CLI | `gh release view 0.5.0 --json assets` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0016 | AC-0001 | WU2 | automated | Content of `main` `586a0fd`, after `npm ci` and `npm run build` | Node 26.13.1, npm 11.20.0, Windows | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0001 |
| EVD-0017 | AC-0001 | WU2 | review | The EVD-0001 to EVD-0016 mapping and the Criterion Decisions, read only | independent read-only review | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0018 | AC-0003 | WU3 | automated | `README.md` on `main` `586a0fd` | Git Bash grep | `grep -n BRAT README.md` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0019 | AC-0002; AC-0004 | WU2 | automated | Content of `main` `586a0fd` (both mutations of EVD-0003 restored), after `npm ci` and `npm run build` | Node 26.13.1, npm 11.20.0, Windows | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0003 |
| EVD-0020 | AC-0002; AC-0004 | WU2 | review | The EVD-0003 to EVD-0019 mapping, `src/core.ts` and the two affected test cases, read only | independent read-only review | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0002 resolves EVD-0001: 16 of 16 tests pass after the build. EVD-0003 is the expected red: each mutation fails exactly one test (the CLI path case, then the write-key case). EVD-0006 lists 13 commits for `src/main.ts`, back to `ecd1cef` (0.1.0).

An independent read-only review found that EVD-0016 observes the same guarantee, criterion (AC-0001), Work Unit (WU2) and command as EVD-0001 on a later revision, so EVD-0016 resolves EVD-0001; EVD-0002 named a wider criterion set and does not. The reviewer had no shell, so the 16 of 16 result of EVD-0016 is the writer's run. The same review asked AC-0003 to cite the README's BRAT steps, now EVD-0018. A second independent review found that EVD-0019 answers the expected RED EVD-0003 on the same criteria (AC-0002, AC-0004), Work Unit and command: `src/core.ts` again resolves the CLI path from the setting and deletes `VAULT_SEARCH_QDRANT_API_KEY`, and both test cases reach that code; EVD-0019 is the GREEN for EVD-0003, run by the writer.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0010; EVD-0012; EVD-0014; EVD-0016; EVD-0017 | EVD-0016 resolves the NOT_RUN EVD-0001 (independent review EVD-0017); evidence passes; accepted by the project owner's instruction to complete the Task (2026-12-09) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0002; EVD-0010; EVD-0019; EVD-0020 | EVD-0019 resolves the expected RED EVD-0003 (independent review EVD-0020); evidence passes; accepted by the project owner's instruction to complete the Task (2026-12-09) | project owner | Frontend Engineer | none |
| AC-0003 | accept | accepted | EVD-0013; EVD-0015; EVD-0018 | Evidence passes; accepted by the project owner's instruction to complete the Task (2026-12-09) | project owner | Frontend Engineer | none |
| AC-0004 | accept | accepted | EVD-0002; EVD-0009; EVD-0014; EVD-0019; EVD-0020 | EVD-0019 resolves the expected RED EVD-0003 (independent review EVD-0020); evidence passes; accepted by the project owner's instruction to complete the Task (2026-12-09) | project owner | Frontend Engineer | none |
| AC-0005 | accept | accepted | EVD-0006 | Evidence passes; accepted by the project owner's instruction to complete the Task (2026-12-09) | project owner | Frontend Engineer | none |

##### Remaining Conditions

- `template-distribution` did not run: it is not applicable in a derived workspace.
- Closed 2026-12-10: the project owner installed 0.5.0 through BRAT in the blog-data vault (installed `main.js` and `styles.css` match the release assets by SHA-256) and saw the related-notes panel and the connection check succeed.
- The template's POSIX-only harness parts and the template contract suite on Windows stay as recorded in Work Performed; they are outside this package.

#### Handoff

##### Promotion Receipt

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPEC-0042-PLAN-0001-PRM-0001 | Tag releases with `main.js`, `manifest.json` and `styles.css`, installed by BRAT | `docs/02.architecture/02.decisions/0029-plugin-build-and-delivery.md` | Chosen Option | 2a1b9bd4807e59ba939b7b340ffe7f0bbba26d8b | yes | PASS | project owner | none |

##### Next Owner

None for this package. Later plugin changes open a new Spec Package.

## 적용과 확인

### 적용 방법

Implement after the Spec and Plan are approved.

### 확인 기준

Record actual commands, failures and checks not run in this Task. The project owner decides acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [Plan](../plan.md) | The parent Plan |

### 외부 근거

None beyond the Spec.
