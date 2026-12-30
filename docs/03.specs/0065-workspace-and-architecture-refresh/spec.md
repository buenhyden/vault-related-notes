---
title: "Workspace Governance Refresh and Dual-Layer Architecture Documentation"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0065"
initial_authorization: "SPEC-0065-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Workspace Governance Refresh and Dual-Layer Architecture Documentation

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Refresh and reconcile all `docs/00.workspace/` governance and workspace-architecture documents for the current derived `Vault Related Notes` (`v0.8.0`) repository, add a dedicated workspace binding view for the plugin development and delivery toolchain (`WS-AD-0002`), and establish the canonical product Architecture Description (`AD-0001`) under `docs/02.architecture/01.descriptions/` with synchronized `REQ-0001` traceability while preserving every `tests/template_contract/` invariant.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0001 (preserve reviewed intake), REQ-0001-FR-0003 (registered Stage 99 profiles and trace links), REQ-0001-FR-0002..FR-0006 and REQ-0001-NFR-0001..NFR-0003 (canonical product architecture disposition in `AD-0001`). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) and [ADR-0030](../../02.architecture/02.decisions/0030-confirmed-index-update.md) supply the accepted product decisions.

##### Consumers

Project maintainers, architects, QA inspectors, operators, and AI agents consulting Stage 00 workspace policies, Stage 00 workspace architecture, Stage 01 requirements, and Stage 02 product architecture.

#### Scope

##### In Scope

- **Workspace Architecture (`docs/00.workspace/02.architecture/**`)**:
  - Refresh `0001-workspace-control-plane.md` (`WS-AD-0001`) for the derived `Vault Related Notes` workspace (removing the false `0002-glossary.md` `dev/main` claim, updating runtime/CI/runner bindings to the active GitHub-hosted `ubuntu-latest` 6-workflow setup, and separating template-maintenance clauses clearly).
  - Add `0002-plugin-dev-and-delivery-workspace.md` (`WS-AD-0002`) documenting the derived plugin development, build (`esbuild` + TypeScript `7.0.2`), lint (`oxlint`), test/coverage (`node:test` + 90% floor), Git hook, CI/CD (`ci-global`, `ci-security`, `pr-lint`, `labeler`/`triage-pr-review.mjs`, `stale`), and BRAT release (`plugin-release.yml`) workspace bindings.
  - Register `0002-plugin-dev-and-delivery-workspace.md` in `docs/99.templates/registry.json` (`governance:workspace-architecture.targets`) and update `docs/00.workspace/02.architecture/{README,01.descriptions/README}.md`.
- **Product Architecture (`docs/02.architecture/**` and `docs/01.requirements/0001-project-intake.md`)**:
  - Create `docs/02.architecture/01.descriptions/0001-vault-related-notes-architecture.md` (`AD-0001`) documenting the implemented `Vault Related Notes` `v0.8.0` architecture (`src/core.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`, Qdrant read-only path, CLI `query` + confirmed `index`, SecretStorage boundary, safe editor-or-clipboard wikilink insertion, and `###### Requirement Disposition` covering all 9 `REQ-0001` IDs).
  - Register `issued_high_water.AD: 1` (and `SPEC: 65`) in `docs/99.templates/registry.json`, update `docs/02.architecture/{README,AGENTS}.md`, and synchronize `REQ-0001` `##### Verification Links` via `scripts/docs/derive-requirement-owners.py`.
- **Stage 00 Modernization, Deduplication, Conflict Resolution, and Link Cleanup (`docs/00.workspace/**`)**:
  - Resolve all audited conflicts and stale items across `01.project`, `03.process`, `04.quality`, `05.environment`, and `06.maintenance`: remove retired term `impl` and fix `R15` ordering/typos/Node `26.15.1`+`oxlint`+TS `7.0.2`+`esbuild` gaps in `0001-environment-readiness.md`; align `0001-ci-cd-workflow.md` (`R8`, `R35`, `R48`, `labeler.yml`/`triage-pr-review.mjs`) and `0009-versioning.md` (`v<SemVer>` template tags vs derived numeric BRAT tags & `CHANGELOG.md`); clarify derived `main`-only scope vs template-mode clauses in `0003-git-workflow.md`, `0004-github-repository-governance.md`, `0007-sdlc.md`, `0008-template-document-lifecycle.md`, `0001-approval-boundaries.md`, `0003-design-system.md`, `0005-quality-standards.md`, and `0001-workspace-maintenance.md`.
  - Reduce cross-file duplicate policy restatements to canonical owner links while keeping 100% compatibility with `tests/template_contract/`.
  - Convert unlinked backtick document references in `Related Documents` / `Policy and Templates` to proper repository-relative Markdown links and unify `[Workspace Governance]` link labels across all 6 Stage 00 subdirectory `README.md` files.

##### Out of Scope

- Changing plugin runtime code (`src/**`, `styles.css`, `manifest.json`, `package.json`), bumping the plugin version (`0.8.0` stays current), or touching held PR #55 (`typescript 7.0.2 -> 7.1.2`).
- Deleting template-compatibility contract assertions under `tests/template_contract/`.
- Creating a new Stage 99 document family or changing `docs_a02b.py` reference boundaries.

#### Behavior Contract

##### Inputs and Outputs

- **Workspace architecture layer (`docs/00.workspace/02.architecture/01.descriptions/`)**: holds `WS-AD-0001` (control plane) and `WS-AD-0002` (derived plugin dev/delivery workspace), both using `type: "governance/workspace-architecture"`, `scope.layer: "workspace"`, and linking only to `docs/02.architecture/README.md` (never directly to `02.architecture` payload files).
- **Product architecture layer (`docs/02.architecture/01.descriptions/0001-vault-related-notes-architecture.md`)**: holds `AD-0001` (`type: "sdlc/architecture-description"`, `layer: "architecture"`, `scope.layer: "product"`), transitions cleanly `draft -> in-review -> active` across commits, and serves as the single writer of `Requirement Disposition` for `REQ-0001`.
- **Stage 00 policies & READMEs (`docs/00.workspace/**`)**: contain zero unresolved internal conflicts, zero retired terms (`impl`), zero false cross-references, and valid repository-relative links.

##### Failure Behavior

- Any unregistered path, wrong `scope.layer`, `A02B` reference-boundary breach, `REQ-0001`↔`AD-0001` disposition drift, broken cross-link, lifecycle jump, or `tests/template_contract/` regression fails validation and blocks completion.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0065-CHK-0001 | All document contracts, cross-links, relation sync (`AD-0001` ↔ `REQ-0001`), lifecycle transitions, runtime contracts, and repository contract tests pass with zero diagnostics | `docs/00.workspace/**`, `docs/01.requirements/0001-project-intake.md`, `docs/02.architecture/**`, `docs/03.specs/**`, `docs/99.templates/registry.json` | local process and hosted runner | every change in this package | SPEC-0065-VER-0001 |
| SPEC-0065-CHK-0002 | Independent read-only review verifies zero conflicts, zero false references, accurate v0.8.0 plugin and workspace architecture descriptions, proper W/P layer separation, and zero runtime/plugin drift | The diff against `main` | independent reader | before acceptance | SPEC-0065-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | `documents.py contracts`, `cross-links`, `docs_relations.py`, `runtime.py contracts`, `readiness.py doc-readiness`, `test_responsibility_layers.py`, and full hosted PR CI (`ci-global`, `ci-security`, `lint-pr`, `triage`) pass | REQ-0001-FR-0003 |
| AC-0002 | Independent read-only review confirms `WS-AD-0001`, `WS-AD-0002`, `AD-0001`, `REQ-0001`, and refreshed Stage 00 docs are accurate, conflict-free, deduplicated, and preserve plugin `0.8.0` and held PR #55 boundaries | REQ-0001-FR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0065-VER-0001 | AC-0001 | Local document/relation/runtime/contract validations and hosted PR CI checks | automated | The Task's Results |
| SPEC-0065-VER-0002 | AC-0002 | Independent read-only review of the diff against `main` | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0003 | AD-0001 | AC-0001 | SPEC-0065-VER-0001 |
| REQ-0001-FR-0001 | AD-0001 | AC-0002 | SPEC-0065-VER-0002 |
