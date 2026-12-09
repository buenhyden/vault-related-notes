---
title: "Vault Related Notes Plugin Migration"
version: "0.2.1"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-09"
layer: "specs"
artifact_id: "SPEC-0042-PLAN-0001"
parent_ids: ["SPEC-0042"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Vault Related Notes Plugin Migration

## 문서 개요

### 목적과 독자

This Plan orders the work that implements [SPEC-0042](spec.md). The project owner approves the sequence and the implementing agent follows it.

### 책임과 적용 범위

It covers the stack manifest, the merged plugin history, the TypeScript source and tests, the release workflow and the README. The search CLI, Qdrant and blog-data stay unchanged.

## 내용 계약

### 입력과 전제

The approved [REQ-0001](../../01.requirements/0001-project-intake.md), the Spec, and the plugin history extracted from blog-data dev `cd5005ab93` with `git filter-repo` (paths `scripts/obsidian-plugins/vault-related-notes/`, `.obsidian/plugins/vault-related-notes/` and `tests/vault/vault-related-notes-plugin.test.mjs`).

### 본문과 규칙

#### Overview

##### Outcome

Implement the Spec in three Work Units: activate the npm stack and merge the history, convert to TypeScript with the new setting, then add the release workflow and README. Rejected: copying the files without history, because the Spec requires `git log --follow` to reach 0.4.0; and a hand-written CommonJS file without a build, because the Requirement chose TypeScript.

###### Scope

`package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs`, `.gitignore`, `manifest.json`, `styles.css`, `src/**`, `tests/application/**`, `.github/workflows/plugin-release.yml`, `README.md`, and this package.

##### Constraints

No secret enters the repository; the Qdrant URL and keys stay in Obsidian SecretStorage or the user environment. Dependencies are exact versions in `package-lock.json`. Architecture compliance: there is no Architecture Description; the plugin keeps one component that reads Qdrant and starts the CLI.

###### Risks and Mitigations

- A behaviour drift in the port: the 0.4.0 tests run against the TypeScript core, owner Frontend Engineer.
- The bundle does not load in Obsidian: a test loads the built `main.js` with a stub `obsidian` module.
- A release with mismatched versions: the workflow refuses a tag that differs from `manifest.json` or `package.json`.

###### Escalation

Stop and ask the project owner if a 0.4.0 behaviour cannot be kept or a dependency needs approval beyond those named here.

#### Dependencies

##### Prerequisites

Node 26 and npm; the plugin history in a scratch clone; GitHub Actions on the repository for releases.

##### Shared Resources

`package.json` and `package-lock.json` are written by WU1 and read by WU2 and WU3.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The npm stack is active and the plugin history is merged | none | Frontend Engineer | `package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs`, `.gitignore`, `manifest.json`, `styles.css`, `src/main.js`, `tests/application/vault-related-notes-plugin.test.mjs` | AC-0005 | SPEC-0042-PLAN-0001-CHK-0004 |
| WU2 | TypeScript source with the CLI path setting, and ported tests | WU1 | Frontend Engineer | `src/**`, `tests/application/**`, `manifest.json`, `package.json` | AC-0001; AC-0002; AC-0004 | SPEC-0042-PLAN-0001-CHK-0001; SPEC-0042-PLAN-0001-CHK-0002 |
| WU3 | Tag release workflow and BRAT installation guide | WU2 | Frontend Engineer | `.github/workflows/plugin-release.yml`, `README.md` | AC-0003 | SPEC-0042-PLAN-0001-CHK-0003 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0042-TSK-0001](01.tasks/tsk-0001-plugin-migration.md) |
| WU2 | [SPEC-0042-TSK-0001](01.tasks/tsk-0001-plugin-migration.md) |
| WU3 | [SPEC-0042-TSK-0001](01.tasks/tsk-0001-plugin-migration.md) |

##### Dependency Edges

WU2 waits for WU1 because it renames the merged `src/main.js` and uses the npm stack. WU3 waits for WU2 because the workflow builds and tests the TypeScript source.

###### Change and Rollback

Each Work Unit lands as its own commits on the work branch. Rollback is a revert commit; no data or external state changes until a tag is pushed. A wrong release is deleted on GitHub and replaced by a new patch version.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0042-PLAN-0001-CHK-0001 | The 0.4.0 cases and the CLI path cases pass | `npm test` on the TypeScript core | local Node process | after WU2 | Task Results |
| SPEC-0042-PLAN-0001-CHK-0002 | Types check and the bundle loads | `npm run build` then `npm test` | local Node process | after WU2 | Task Results |
| SPEC-0042-PLAN-0001-CHK-0003 | The workflow passes governance checks and the README names the BRAT steps | `bash scripts/ws.sh validate` and review | local and GitHub Actions | after WU3 | Task Results |
| SPEC-0042-PLAN-0001-CHK-0004 | The history reaches the blog-data commits | `git log --follow` | local Git | after WU1 | Task Results |

##### Selected Checks

CHK-0001 covers normal results, a missing note, an HTTP error, a login page and a write key in the parent environment. CHK-0002 fails when the bundle needs a module other than `obsidian` or a Node built-in. CHK-0003 includes a tag that differs from `manifest.json`.

##### Evidence Plan

Run CHK-0001 and CHK-0002 before each commit that changes `src/`; run the commit-stage changed validation before every commit; record results in the Task.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| SPEC-0042-PLAN-0001-PRM-0001 | SPEC-0042 | System Architect | `docs/02.architecture/02.decisions/0029-plugin-build-and-delivery.md` | `README.md` installation and release steps | SPEC-0042-PLAN-0001-CHK-0003 | SPEC-0042-TSK-0001 |

###### Durable Meaning

The delivery contract (tag releases with three assets, installed by BRAT) outlives the package in ADR-0029; the root README carries the user steps and the tests carry the behaviour contract.

##### Consumer Updates

The README's installation and release section follows ADR-0029.

## 적용과 확인

### 적용 방법

Implement after the Spec and this Plan are approved.

### 확인 기준

Record actual commands, failures and checks not run in the Task.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0042](spec.md) | The contract this Plan carries out |

### 외부 근거

None beyond the Spec.
