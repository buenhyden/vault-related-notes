---
title: "Plugin Development and Delivery Workspace"
version: "1.1.11"
type: "governance/workspace-architecture"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
artifact_id: "WS-AD-0002"
initial_authorization: "SPEC-0065-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Plugin Development and Delivery Workspace

## 내용 계약

### 본문과 규칙

#### Context

##### Subject

This workspace architecture view describes the local development, build, static quality,
testing, coverage, GitHub Actions CI/CD, and BRAT release toolchain bound inside the
`Vault Related Notes` derived repository (`workspace_mode: "derived"`, `main`-only
delivery branch, current plugin release `0.9.2`). It complements
[Workspace Control Plane](0001-workspace-control-plane.md) (`WS-AD-0001`), which owns the
governance, agent/provider, and shared-memory control plane.

The runtime structure of the delivered Obsidian plugin is not part of this view;
[Workspace Architecture](../README.md) lists its description.

##### Audience and Boundary

Plugin engineers, QA inspectors, release maintainers, and AI agents use this view to
understand how source changes in `src/**`, `styles.css`, `DESIGN.md`, `tests/application/**`,
and `.github/**` flow from local editing through hooks, PR CI, and tagged GitHub Release
publication. This document does not redefine Stage 00 policies, Stage 99 forms, or the structure
of the plugin in [WS-AD-0003](0003-plugin-structure.md), and records no live run logs or Task acceptance.

#### Structure

##### Ownership and State

| Binding | Actual source or location | Owning concern |
| --- | --- | --- |
| Plugin source, styles, design tokens, and manifest | `src/core.ts`, `src/wiki.ts`, `src/main.ts`, `styles.css`, `DESIGN.md`, `manifest.json`, `esbuild.config.mjs`, `tsconfig.json` | Frontend Engineer; designs that are not implemented yet live in Stage 02 |
| Dependency lock and runtime pins | `package.json`, `package-lock.json`, `.node-version` (`26.15.1`), `.python-version` (`3.14.11`), `scripts/setup/validation-env.lock` | Frontend Engineer (Node devDependencies: `typescript 7.1.2`, `esbuild 0.28.2`, `oxlint 1.100.0`, `oxfmt 0.85.0`, `obsidian 1.16.0`, `@types/node 26.6.12`; zero runtime `dependencies`); Platform Engineer (validation lock) |
| Plugin unit and integration tests | `tests/application/` (`core.unit.test.mjs`, `plugin.integration.test.mjs`, `plugin.view.integration.test.mjs`, `wiki.unit.test.mjs`, `plugin.wiki.integration.test.mjs`, `plugin-harness.mjs`, `fixtures/exclusion-contract.json`) | Frontend Engineer; `tests/application/README.md` and `tests/application/triage-pr-review.unit.test.mjs` are owned by QA Inspector |
| Repository contract tests | `tests/template_contract/**` executed via `scripts/qa/contract-shards.py` | QA Inspector |
| Local Git hooks | `.pre-commit-config.yaml`, `.cz.toml`, `.gitmessage`, `scripts/harness/install-push-guard.sh`, `scripts/harness/git-hooks/pre-push`, `scripts/harness/protected-branch-push.py` | Governance Architect and Platform Engineer |
| GitHub Actions CI/CD & PR governance | `.github/workflows/` (`ci-global.yml`, `ci-template-contracts.yml`, `ci-security.yml`, `pr-lint.yml`, `labeler.yml`, `stale.yml`, `plugin-release.yml`), `.github/scripts/triage-pr-review.mjs`, `.github/scripts/check-coverage-local.mjs`, `.github/checks/check-coverage.sh`, `.github/CODEOWNERS`, `.github/labeler.yml`, `.github/PULL_REQUEST_TEMPLATE.md` | Infra DevOps and Governance Architect (`repository-surface.md` indexes the GitHub surface) |
| Generated local build and coverage artifacts | `main.js` (gitignored production bundle), `coverage/lcov.info` (gitignored coverage output) | Creating build/test command; never committed to `main`, published only as release assets by `plugin-release.yml` |

##### Components and Flows

The development loop separates fast zero-build static/unit feedback from single-pass
bundle-and-coverage verification:

1. **Authoring & Static Checks**: `npm run lint` (`oxfmt --check .`, then `oxlint --deny-warnings src tests/application esbuild.config.mjs .github/scripts`), `npm run typecheck` (`tsc --noEmit`), and `npm run test:unit` (Node 26 native TypeScript stripping against `src/core.ts`, `src/wiki.ts`, and `.github/scripts/triage-pr-review.mjs`).
2. **Bundling & Integration Coverage**: `npm run build:bundle` (`node esbuild.config.mjs production`) compiles `src/main.ts`, `src/core.ts` and `src/wiki.ts` into `main.js` (the modules that stay outside the bundle are in [WS-AD-0003](0003-plugin-structure.md)). `npm run test:coverage` builds once, executes all `tests/application/` suites under `node --test --experimental-test-coverage`, and writes `coverage/lcov.info`. `npm run check` runs `lint` + `typecheck` + `test:coverage` + `.github/scripts/check-coverage-local.mjs` in one non-redundant pass, matching `.github/checks/check-coverage.sh` (`>= 90%` line coverage on `src/core.ts` and `coverageFloors` `main.js: 95`, `src/wiki.ts: 90`).
3. **PR Triage & Quality Gates**: opening or updating a PR against `main` triggers path-based checks in `ci-global.yml`, governance/script/workflow-scoped contract tests in `ci-template-contracts.yml`, security checks in `ci-security.yml`, Conventional Commit PR title validation in `pr-lint.yml`, and trusted-base size/high-risk labeling in `labeler.yml` via `.github/scripts/triage-pr-review.mjs`.
4. **Release Publication**: after bumping `manifest.json`, `package.json`, `package-lock.json`, `README.md`, and `CHANGELOG.md` on `main`, pushing a matching numeric Git tag (e.g. `0.9.2`, no `v` prefix) triggers `.github/workflows/plugin-release.yml` under GitHub Actions `environment: release`, which verifies `main` ancestry, version parity, `lint-format`, `oxfmt --check`, `oxlint`, `tsc`, and `npm test` in a clean checkout before uploading `main.js`, `manifest.json`, and `styles.css` to a Draft Release, comparing the uploaded files byte for byte (a mismatch would reach BRAT users), and publishing for BRAT.

#### Runtime

##### Development and Validation

| Stage | Trigger / Command | Checks Executed | Failure Boundary |
| --- | --- | --- | --- |
| Local development | `npm run dev` / `npm run check` | Watch build or single-pass `oxfmt --check`, `oxlint`, `tsc --noEmit`, `esbuild`, `node:test`, LCOV coverage + `check-coverage-local.mjs` | Blocks local readiness until 0 lint warnings, 0 type errors, 100% passing tests, and `src/core.ts >= 90%`, `src/wiki.ts >= 90%`, `main.js >= 95%` floors |
| Commit hook (`pre-commit`, `commit-msg`) | `git commit` | `plugin-lint` (`oxfmt --check`, `oxlint`), `ruff-check` and `ty` (Python), `markdownlint-cli2`, `check-json`, `gitleaks`, `validate-docs-schema` (`--stage commit`), Commitizen & merge/revert exception check | Blocks commit; `doc-readiness` and full `lifecycle-corpus` defer to PR |
| Push hook (`pre-push`) | `git push` | `protected-branch-push.py` (refuses direct push to `main`), `plugin-pre-push` (`typecheck` + `test:unit`) | Blocks push before touching remote refs |
| PR CI (`main`) | Pull request to `main` | `ci-global.yml` (`pre-commit` incl. `lint`/`typecheck`, `test-coverage` when app/`.github/scripts/` touched, `ci-result`), path-scoped `ci-template-contracts.yml` (2-shard `contract-tests` on governance/script/workflow PRs), `ci-security.yml` (`gitleaks`, `zizmor`, `actionlint`, `ruff-check`, `ty`), `pr-lint.yml`, `labeler.yml` | Blocks merge until all required checks pass |
| Release tag (`[0-9]+.[0-9]+.[0-9]+`) | `git push origin <semver>` | `plugin-release.yml` (`environment: release`) clean-room verification, Draft Release asset upload, byte verification, publish | Aborts publication on ancestry, version, check, or asset mismatch |

From an edit to the installed plugin, the steps run in this order, and a failed CI sends the change back to the edit:

<!-- DIAGRAM:START id="plugin-delivery-pipeline" type="process"
mermaid:
flowchart LR
    edit["소스 편집<br/>src / styles.css"] ==> check["로컬 검사<br/>npm run check"]
    check ==> hooks["Git 훅<br/>commit / push"]
    hooks ==> ci["PR CI<br/>ci-global / security"]
    ci ==>|FAIL| edit
    ci ==>|PASS| merge["main 병합<br/>pull request"]
    merge ==> tag["버전 태그<br/>x.y.z"]
    tag ==> release["릴리스 검증<br/>plugin-release.yml"]
    release ==> assets["GitHub Release<br/>3 assets"]
    assets ==> brat["BRAT 설치<br/>Obsidian"]
-->

![소스 편집에서 로컬 검사, Git 훅, PR CI, main 병합, 버전 태그, 릴리스 검증, GitHub Release를 거쳐 BRAT 설치까지 이어지는 배포 흐름](../03.diagrams/plugin-delivery-pipeline.svg)

<!-- DIAGRAM:END -->

##### Memory and Session Binding

The plugin development and release toolchain is stateless with respect to
`.workspace-memory/` and `.workspace-capture/`. Neither `npm` scripts nor GitHub Actions
workflows read or write cooperative agent memory or session archives; those bindings stay
isolated inside the control plane described by [WS-AD-0001](0001-workspace-control-plane.md).

##### Provider and CI Binding

All 7 active GitHub Actions workflows run on GitHub-hosted `ubuntu-latest` runners with
`npm ci --ignore-scripts` and pinned Node (`26.15.1`) / Python (`3.14.11`) runtimes.
`labeler.yml` checks out the trusted base SHA with `persist-credentials: false` before
running `.github/scripts/triage-pr-review.mjs` so fork or unreviewed PR code cannot
execute with elevated label/comment permissions. On Windows local environments, `.workspace-env`
holds the isolated Python/Node validation tools while `npm` scripts run natively in Node 26
(see [Environment Readiness](../../05.environment/0001-environment-readiness.md) and the
QA & CI/CD operator guide under [Operations](../../../05.operations/README.md)).

#### Verification

##### Evidence and Limits

This view models the workspace toolchain bindings and does not replace live test or CI
evidence. Actual lint, typecheck, test, coverage, contract-suite, and release-publication
outcomes are recorded in each change's owning Spec Task or GitHub Actions run. Local
Windows execution does not substitute for hosted Ubuntu CI or clean-room release workflow
verification.

#### References

##### Canonical Owners

- [Workspace Control Plane](0001-workspace-control-plane.md)
- [CI/CD Workflow](../../03.process/0001-ci-cd-workflow.md)
- [Git Workflow](../../03.process/0003-git-workflow.md)
- [GitHub Repository Governance](../../03.process/0004-github-repository-governance.md)
- [Quality Standards](../../04.quality/0005-quality-standards.md)
- [Design System Policy](../../04.quality/0003-design-system.md)
- [Environment Readiness](../../05.environment/0001-environment-readiness.md)
- [Designs not implemented yet](../../../02.architecture/README.md)
- [Operations hub](../../../05.operations/README.md)
- [Document forms hub](../../../99.templates/README.md)
