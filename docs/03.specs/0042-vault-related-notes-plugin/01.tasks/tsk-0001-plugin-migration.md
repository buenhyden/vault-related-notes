---
title: "Vault Related Notes Plugin Migration"
version: "0.6.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-09"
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

##### Blockers and Decisions

2026-12-09: the project owner's instruction to proceed Requirement, Spec, then implementation approves SPEC-0042, its Plan and ADR-0029 for the stated scope; this Task moves to ready.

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

##### Resolution Links

EVD-0002 resolves EVD-0001: 16 of 16 tests pass after the build. EVD-0003 is the expected red: each mutation fails exactly one test (the CLI path case, then the write-key case). EVD-0006 lists 13 commits for `src/main.ts`, back to `ecd1cef` (0.1.0).

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await actual evidence and the review its Review risk requires | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await actual evidence and the review its Review risk requires | none | Frontend Engineer | none |
| AC-0003 | undecided | pending | none | Await actual evidence and the review its Review risk requires | none | Frontend Engineer | none |
| AC-0004 | undecided | pending | none | Await actual evidence and the review its Review risk requires | none | Frontend Engineer | none |
| AC-0005 | undecided | pending | none | Await actual evidence and the review its Review risk requires | none | Frontend Engineer | none |

##### Remaining Conditions

All criteria await implementation.

#### Handoff

##### Promotion Receipt

Not yet promoted.

##### Next Owner

Frontend Engineer implements WU1 after the Spec and Plan are approved.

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
