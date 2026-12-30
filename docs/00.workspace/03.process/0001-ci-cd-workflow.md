---
title: "CI/CD Workflow Governance"
version: "5.5.2"
type: "governance/rule"
status: "active"
owner: "Governance Architect"
updated: "2026-12-30"
artifact_id: "WS-PRC-0001"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# CI/CD Workflow Governance

## 내용 계약

### 본문과 규칙

#### Purpose and Scope

##### Objective

Govern repository checks, branch promotion, release workflows, permissions,
and deployment approval with evidence appropriate to each execution boundary.

###### Authority

Governance Architect owns this policy, as its front matter records. Amending it
follows the Stage 00 policy control in [Approval Boundaries](../04.quality/0001-approval-boundaries.md).

##### Applies To

Applies to `.github/workflows/**`, their scripts, triggers, permissions,
artifacts, protected environments, a hosted build service configured from a
tracked file in this repository, and contributors who modify or approve them.

###### Exclusions

This policy records no exclusion: its scope statement names only where it
applies.

#### Rules

##### Requirements

| Rule ID | Condition | Requirement | Enforcement | Evidence |
| --- | --- | --- | --- | --- |
| R1 | GitHub Actions jobs, local validators, hooks, and coverage enforcement | They are checks; the Scope Gate, Authorization Gate, and Integration Gate are the only human authorization transitions; a green check neither substitutes for approval nor makes a failed required check pass (section 1). | none | none |
| R2 | Workflow stage allocation | Workflows consume the Git Workflow stage allocation without a second phase table (section 2). | manual review | none |
| R3 | PR titles and commit messages | The PR-title producer reads the trusted base `.cz.toml` and applies its authored Unicode grammar without commit-only generated exceptions; local Commitizen and its separate exact exception guard inspect the actual commit message file; these inputs are not interchangeable proof; no historical-range rewrite or extra commit-range grammar producer is introduced (section 2). | PR-title producer; Commitizen; exception guard | none |
| R4 | Document-link validation | Applies to local and isolated Actions candidates; source and target paths are checked before reads; network destinations are not fetched; Actions presence alone supplies no N/A (section 2). | repository-confined document-link validation | none |
| R5 | PR verification | Selects changed-impact checks from a validated comparison between the PR base and candidate, including applicable read-only formatting and linting; in this derived plugin workspace, PR workflows target `main` only (`workspace_mode == "derived"`), `application_required` follows actual plugin or CI-wiring paths (plugin-only changes stay narrow with `code-style` plus active application verification, and non-app changes skip application checks and coverage); changed-impact readiness applies per-package Spec rules only to Spec packages the change touches, including on a global-impact fallback; the integrator's final full run and the release profile still check every package (section 2). | PR verification; final full run; `release` profile | none |
| R6 | The execution boundary of PR code | In this derived repository every job runs on a GitHub-hosted runner, a new virtual machine for each job, and no self-hosted runner is registered; a self-hosted boundary, once adopted, must use an isolated ephemeral worker with no persistent credentials, trusted workspace, host sockets or production connectivity exposed to untrusted PR code; if isolation is unavailable, report the hosted check unavailable and retain the blocker; its PR code jobs target a dedicated self-hosted ephemeral worker label; runner-group restrictions, actual ephemeral teardown, host/network/credential separation and event trust require operator readback before activation (section 2). | operator readback | Operator readback (section 2) |
| R7 | Ordinary PR jobs | Have read-only repository permissions and prepare the pinned validation runtime within the isolated job; the CI installer consumes the validated selected-tool plan; unrelated application tools are not a prerequisite for ordinary documents; selected checks fail when their required tool is unavailable or its required version is wrong; PR jobs do not publish releases, mutate branches or acquire deployment secrets (section 2). | CI installer; selected checks | none |
| R8 | Stage ownership of QA | Implementation regression acceptance belongs to the authoring stage; PR verification checks its declared changed contracts and, in this derived repository, runs the whole contract suite in the `contract-tests` job of `ci-global.yml`, whose failure fails `CI Result / selected checks`; integrated `main` push jobs (and `dev` push jobs in template mode) perform operational metadata or authorized release work and do not repeat PR or application QA (section 2). | none | none |
| R9 | The canonical PR plan | One canonical PR plan owns base/candidate, changed paths, selected leaves, prerequisite tools and active affected application scope; workflows bind and consume that plan rather than reclassifying Markdown paths; actual producer failures/unavailable states reach stable outcome summaries (section 2). | canonical PR plan | Stable outcome summaries (section 2) |
| R10 | A still-consumed PR check or artifact | Keep it until its consumers and required-check settings have a reviewed migration; a missing downloader alone does not prove it unused (section 2). | manual review | Reviewed migration (section 2) |
| R11 | Local and release profiles | Workspace identity comes from `.project-template.json`; the complete local current-surface profile is `full` when Git Workflow requires that scope; final handoff does not itself require a new aggregate; the materialized template main skeleton uses `release`, which owns strict distribution verification; a source-tree PASS does not validate generated bytes; Stage 05 owns review and promotion from the `release-prep` preview; derived identity activation remains separately verified when applicable (section 2). | `full` and `release` profiles | none |
| R12 | Hosted results and integration exceptions | Preserve actual failed, unavailable, skipped, queued and cancelled hosted results; any permitted integration exception is scoped in its current Task under Approval Boundaries and grants no standing waiver or server bypass (section 2). | manual review | Current Task (section 2) |
| R13 | Each job | Declares least-privilege job-level `permissions` and a reviewed platform/process upper bound through `timeout-minutes`, which is not a work deadline, reserve or execution reapproval gate; termination preserves partial evidence and follows safe child cleanup (section 3). | `delivery.py workflows` (Verification) | none |
| R14 | Branch-filtered, scheduled, tag-triggered, `workflow_run`, and write-capable workflows | Declare concurrency; pull-request concurrency identifies the workflow, event, and pull-request number; non-PR lanes use the full ref (section 3). | `delivery.py workflows` (Verification) | none |
| R15 | Third-party actions and checkout credentials | Actions are pinned to full immutable commit SHAs; checkout credentials use `persist-credentials: false` except in the narrowly approved generated-branch step that needs them (section 3). | `delivery.py workflows` (Verification) | none |
| R16 | Cloud authentication and credentials | Prefer OIDC; do not place credentials in workflow files, fixtures, logs, or generated artifacts (section 3). | `validate-security.sh` (Verification) | none |
| R17 | Each consuming job | Prepares the runtime, tools and dependencies its selected validation and security producers require; installs in another job do not establish availability; runtime required-tool and version failures remain blocking; actual security scanners and their failure propagation remain required; the CI stack installer verifies its CI trust boundary before mutation and refuses ordinary local execution (section 3). | CI stack installer; runtime required-tool checks | none |
| R18 | Observations within a stage | One job owns each observation within its assigned stage; avoid repeating application lint, tests or measured coverage in a second job with identical purpose and inputs (in this plugin workspace, `pre-commit` runs static `oxlint` and `tsc --noEmit` via `verify-application` when plugin, `.github/checks/`, or `.github/scripts/` paths change, while `test-coverage` is the sole CI producer running `build:bundle`, the active application unit and integration test suite, LCOV generation and the coverage check (90%, with a separate floor for each file in `coverageFloors` of `package.json`), both installing via `npm ci --ignore-scripts`); distinct scanner versions, trust boundaries and input scopes are not automatically equivalent; scheduled/manual security prepares its own dependencies and scanners (`validate-security.sh`, `security.py dependency-audit`, and CodeQL `actions, javascript-typescript, python`), and an application check from a different event cannot silently discharge that obligation; the PR `security-audit` job runs Gitleaks and the pinned `zizmor`, `actionlint` and `bandit` hooks on changed files (section 3). | `delivery.py workflows` for the PR security scan; otherwise manual review | none |
| R19 | A skipped hook | Names a replacement whose event, branch, path, prerequisite, job and step execution conditions preserve execution and failure propagation for the adopted validation inputs; hook existence or matching branches alone is insufficient (section 3). | production delivery validation; contract tests verify its detection | none |
| R20 | `pull_request_target`, deployment writes, generated branches, and other elevated trust boundaries | Require explicit architecture and approval review (section 3). | manual review | none |
| R21 | A `workflow_run` diagnostic | Consumes allowlisted run metadata only; does not check out or execute the completed run's head or download its artifacts; this repository has no such workflow, because GitHub Actions already shows a failed run (section 3). | manual review | none |
| R22 | Named evidence artifacts and secret scanner reports | A named evidence artifact fails when its producer creates no file; secret scanner reports must be redacted by their producer and have bounded retention (section 3). | artifact producer | none |
| R23 | The fixed PR coverage check and result aggregate | Coverage needs a runner only after a successful quality job declares canonical applicability true; canonical false is reported as not applicable; failed prerequisites and missing or invalid applicability schedule no coverage worker and fail the always-run result aggregate; selected coverage must succeed and retains its candidate-bound report producer and threshold (section 3). | quality job; coverage job; result aggregate | Summary records the non-applicability reason or failed result (section 3) |
| R24 | Coverage reports | Coverage consumes only a report the current producer run generated; compare file identity and state with their values before the producer run and exclude unchanged candidates; automatic report discovery excludes the example, template and build output paths that stack discovery excludes; a report needed from such a path uses an explicit target path and confirmation that the same producer run generated it (section 3). | coverage consumer | File identity and state before the producer run (section 3) |
| R25 | Merging application `test` and `test:coverage` | Only after the actual scripts, inputs, executed cases and the containment of their guarantees are confirmed; the base template with no active application is not forced to run application checks (section 3). | manual review | none |
| R26 | Template release promotion | Uses the Stage 05 release procedure and a reviewed branch based on `main`; a raw maintenance-history merge is not the release path (section 4). | manual review | none |
| R27 | Workflow-created PRs | Workflows may create or update a PR but may not approve or merge their own PR (section 4). | none | none |
| R28 | Template tags, GitHub Releases and release assets | A template `v<SemVer>` tag or GitHub Release is created only by `scripts/setup/versioned-release.py`; a hand-made template tag or release stays prohibited; every hosted gate still applies; a release never deletes or moves a tag or a GitHub Release, and never deletes or overwrites a release asset (section 4). | none (conduct rules, not enforced by the guard) | none |
| R29 | Template release steps | No release step pushes to `main` or `dev`; it publishes a work branch and opens a PR (section 4). | none | none |
| R30 | Generated changes and generated branches | Staged before index-aware validation and validated before publishing their branch; an existing generated branch advances only by normal fast-forward, an identical candidate tree is a no-op and divergence stops for manual reconciliation; generated commits must not include CI-skipping markers; a maintainer's approval to run workflows is separate from the human approving review required before integration (section 4). | index-aware validation | none |
| R31 | Applicable server build, deployment and publication consumers | Run read-only format/lint checks on the candidate they consume; publication uses the canonical `lint-format` profile on its exact candidate; reuse the consuming validation job when purpose, inputs and trust boundary are identical; do not add a second full QA run to integrated pushes; a violation stops that consumer without rewriting candidate bytes (section 4). | `lint-format` profile | none |
| R32 | A real deployment | Uses a protected environment or equivalent explicit human approval and has current release, rollback, and incident procedures (section 4). | protected environment or human approval | none |
| R33 | Stack-specific jobs | Remain conditional until derived-project intake declares the stack and its toolchain (section 4). | none | none |
| R34 | Template release preparation and publication | One explicitly dispatched producer owns them; Commitizen bump metadata is disabled; version choice follows the reviewed public compatibility decision rather than automatic message-to-version inference; preparation creates a reviewed `main`-target release-preparation PR and commits its versioned `CHANGELOG.md`; publication is a separate dispatch; neither operation approves or merges the PR on its own (section 4). | `scripts/setup/versioned-release.py` | Reviewed release-preparation PR (section 4) |
| R35 | `CHANGELOG.md` | In template mode, canonical only on the template `main` release surface (no dev changelog); in this derived plugin repository, maintained on `main` via reviewed release-preparation PRs before numeric tag publication under R48; in both modes it must be reviewed and merged before publication, never amended after release as the normal path, and tag pushes never launch a second changelog/release producer (section 4). | manual review | none |
| R36 | Publication of a template tag and Release | Binds one immutable `v<SemVer>` tag and its matching GitHub Release to the exact merged main release candidate; version, changelog, release assets and target must agree; reject an existing tag at another target without moving or deleting it; accept a retry only after verifying the existing target and matching release state; creation races require the same re-read and exact comparison (section 4). | release producer | none |
| R37 | Release assets | Upload and verify on a draft Release before making it public; a failed preparation, missing asset or conflicting publication state stops publication with recoverable draft state; published assets and version tags are immutable; corrections use a new approved version (section 4). | release producer | Explicit recovery record (section 4) |
| R38 | Release tagging workflows | Automatic main-SHA tagging is retired prospectively; existing identity tags and historical Task evidence remain unchanged; no integrated push, PR-close, or tag-push workflow creates a competing release tag or Release (section 4). | none | none |
| R39 | Recording evidence | Each evidence type proves only what the evidence-boundaries table states; record pass, fail, skipped, cancelled, and unavailable outcomes accurately; do not duplicate branch-head tracking in governance documents (section 5). | manual review | Evidence-boundaries table (section 5) |
| R40 | Generated release pull-request bodies | Come from the current pull-request template plus explicit invocation context; the body does not independently assert hosted success, approval, integration, release, or deployment (section 5). | none | none |
| R41 | Active workflows | Discoverable in `.github/workflows/**` and validated from their files; do not maintain a second frozen workflow inventory in code or this policy; add, remove, or rename a workflow together with its script consumers, metadata documentation, and validation coverage (section 6). | workflow validation from files | none |
| R42 | Retiring a test, production scanner, script or automation surface | Only after preserving its still-valid invariant in the durable current owner and tracing live callers across `.github/**`, hooks, profiles, Skills and operations; update consumers and focused checks together; rare but live commands and distinct security or environment observations remain; filename age or apparent duplication is not proof of obsolescence (section 6). | manual review | Owning Task records caller, event/trust scope, inventory classification and disposition (section 6) |
| R43 | Housekeeping automation | May label an inactive Issue or pull request, but inactivity alone never closes, cancels or completes work (section 6). | none | none |
| R44 | Permanent checks and their callers | Apply Quality Standards' necessity review; a discontinued requirement receives its authorized retirement disposition without a new substitute check; preserve actual security producers, required-tool failures and distinct trust-boundary observations (section 6). | manual review | none |
| R45 | `.readthedocs.yaml` | When present (template workspaces), publishes documentation only: it cuts no release, approves nothing, and is neither an integration nor a deployment path; retired in this derived plugin workspace (section 6). | none | Settings or run capture (section 6) |
| R46 | Workflow and metadata changes | Run `python3 scripts/validation/delivery.py workflows` and `metadata`; use `bash scripts/ws.sh validate` when the complete applicable scope is needed; for security-sensitive workflow changes also run `bash scripts/qa/validate-security.sh`; for hosted claims capture the actual run or settings evidence (Verification). | `delivery.py`; `ws.sh validate`; `validate-security.sh` | Actual run or settings capture (Verification) |
| R47 | A conditionally absent check | Only when its owning policy declares the condition; workflow security, human approval, and protected-environment boundaries cannot be bypassed by a local tool limitation (Exceptions). | none | Owning policy's declared condition (Approval and Review) |
| R48 | Plugin release | A version tag without a `v` prefix matches the plugin manifest and package versions, points to a commit on `main`, and triggers `.github/workflows/plugin-release.yml` (the sole active release workflow in this derived plugin repository, where template-only `release.yml` and `release-template-pr.yml` are retired); it runs cache-free `npm ci --ignore-scripts`, `lint-format`, `npm run lint`, `npm run typecheck`, and `npm test`, and its draft must contain the three verified plugin assets before publication (section 4). | `.github/workflows/plugin-release.yml` | Hosted workflow result and release assets |

The rule text below is canonical; this table is its index.

###### 1. Checks are not SDLC Gates

GitHub Actions jobs, local validators, hooks, and coverage enforcement are
checks. The Scope Gate, Authorization Gate, and Integration Gate are the only
human authorization transitions named in `0006-sdlc-gates.md`. A green check neither
substitutes for approval nor makes a failed required check pass.

###### 2. Pull-request and integration checks

[Git Workflow](0003-git-workflow.md) owns the stage allocation; workflows consume
that allocation without a second phase table. [Quality Standards](../04.quality/0005-quality-standards.md)
owns purpose applicability and coverage evidence.

The PR-title producer reads the trusted base `.cz.toml` and applies its authored
Unicode grammar without commit-only generated exceptions. Local Commitizen and
its separate exact exception guard inspect the actual commit message file;
these different inputs are not interchangeable proof. No historical-range
rewrite or extra commit-range grammar producer is introduced.

- Repository-confined document-link validation applies to local and isolated
  Actions candidates. Source and target paths are checked before reads and
  network destinations are not fetched. Actions presence alone supplies no N/A.
- PR verification selects changed-impact checks from a validated comparison
  between the PR base and candidate, including applicable read-only formatting
  and linting. Changed-impact readiness applies per-package Spec rules only to
  Spec packages the change touches, including when a global-impact change falls
  back to the full check set; the integrator's final full run and the release
  profile still check every package, so a finding in an untouched package stays
  visible there.
- In this derived repository every job runs on a GitHub-hosted runner, a new
  virtual machine for each job, and no self-hosted runner is registered. A
  self-hosted execution boundary, once adopted, must use an isolated ephemeral
  worker with no persistent credentials, trusted workspace, host sockets or
  production connectivity exposed to untrusted PR code. Read-only token
  permissions alone do not isolate a persistent runner. If isolation is
  unavailable, report the hosted check unavailable and retain the blocker.
  Its PR code jobs target a dedicated self-hosted ephemeral worker label. The label
  proves no isolation: runner-group restrictions, actual ephemeral teardown,
  host/network/credential separation and event trust require operator readback
  before activation. Configuration edits do not activate a worker.
- Ordinary PR jobs have read-only repository permissions and prepare the
  pinned validation runtime within that isolated job. Local changed-impact
  selection reports only its selected prerequisites. The CI installer consumes the validated selected-tool plan; unrelated
  application tools are not a prerequisite for ordinary documents. Installation
  cost or a recipe is not evidence that selected checks ran. Selected checks fail when their required
  tool is unavailable or its required version is wrong; installation declarations
  alone establish neither availability nor successful execution. PR jobs do not
  publish releases, mutate branches or acquire deployment secrets.
- The commit stage does not run the two leaves that evaluate every Spec Package,
  `doc-readiness` and `lifecycle-corpus`. Except for a change limited to
  application files, which selects neither, the PR runs `lifecycle-corpus`, and
  also `doc-readiness` unless the change is limited to ordinary documents. It
  checks the merge result, so a finding blocks before integration. Where the PR
  runs either leaf, the commit keeps `document-relations`, which `doc-readiness`
  contains.
- Implementation regression acceptance belongs to the authoring stage. PR
  verification checks its declared changed contracts. In this derived repository
  it also runs the whole contract suite: the `contract-tests` job of
  `ci-global.yml` runs `scripts/qa/contract-shards.py` on two runners, one for
  the modules that run in parallel and one for those that must run alone, and a
  failure of either fails `CI Result / selected checks`. The suite needs Linux, and the `regression`
  profile stays a template-mode route. Integrated `main` push jobs (and `dev`
  push jobs in template mode) perform operational metadata or authorized release work;
  they do not repeat PR or application QA. This is declared stage ownership,
  not cross-run result reuse or an assertion that two trees are equivalent.
- One canonical PR plan owns base/candidate, changed paths, selected leaves,
  prerequisite tools and active affected application scope. Workflows bind and
  consume that plan rather than reclassifying Markdown paths. Actual producer
  failures/unavailable states reach stable outcome summaries.
- Keep a still-consumed PR check or artifact until its consumers and
  required-check settings have a reviewed migration. A missing downloader
  alone does not prove the artifact or status is unused.
- Workspace identity comes from `.project-template.json`. The complete local
  current-surface profile is `full` when that scope is required by Git Workflow;
  final handoff does not itself require a new aggregate. Meaningful implementation regression belongs
  to affected authoring acceptance under Git Workflow. The materialized
  template main skeleton uses `release`, which owns strict distribution
  verification. A source-tree PASS does
  not validate generated bytes. `release-prep` materializes its preview at
  `.workspace/repo-support/previews/release-template`; Stage 05 owns review and
  promotion from that registered output. Derived identity activation remains
  separately verified when applicable.
- Preserve actual failed, unavailable, skipped, queued and cancelled hosted
  results. Any permitted integration exception is scoped in its current Task
  under Approval Boundaries; it grants no standing waiver or server bypass.

###### 3. Workflow security

- Each job declares least-privilege job-level `permissions` and a reviewed
  platform/process upper bound through `timeout-minutes`. That cancellation
  boundary is not a work deadline, reserve or execution reapproval gate.
  Termination preserves partial evidence and follows safe child cleanup.
- Branch-filtered, scheduled, tag-triggered, `workflow_run`, and write-capable
  workflows declare concurrency.
- Pull-request concurrency identifies the workflow, event, and pull-request
  number; non-PR lanes use the full ref so unrelated forks, schedules, and
  pushes cannot cancel one another.
- Third-party actions are pinned to full immutable commit SHAs. Checkout
  credentials use `persist-credentials: false` except in the narrowly approved
  generated-branch step that needs them.
- Prefer OIDC for cloud authentication. Do not place credentials in workflow
  files, fixtures, logs, or generated artifacts.
- Each consuming job prepares the runtime, tools and dependencies required by
  its selected validation and security producers. Installs in another job do
  not establish availability in that job. Installation recipes, setup-step
  order and package-install command spelling have no separate static QA check;
  runtime required-tool and version failures remain blocking. Actual security
  scanners and their failure propagation remain required. The CI stack installer
  verifies its CI trust boundary before mutation and refuses ordinary local
  execution.
- One job owns each observation within its assigned stage. Avoid repeating
  application lint, tests or measured coverage in a second job with identical
  purpose and inputs. In this derived plugin repository, `verify-application`
  runs static checks (`npm run lint` via `oxlint` and `npm run typecheck` via
  `tsc --noEmit`) in CI when `test:coverage` is declared, while `test-coverage`
  owns the single CI build (`npm run build:bundle`), the active application unit
  and integration test suite, LCOV
  report, and coverage check. The check holds the total at 90% and judges each file
  named in `coverageFloors` of `package.json` against its own floor, outside the
  total: `main.js`, the built bundle that the integration tests load on an Obsidian
  stub and a fake DOM, has one because it repeats the code of `src/core.ts`, which
  the total already measures. Raise a floor when tests raise
  the measured value; do not lower one to pass. Workflow jobs use `npm` and `pip` dependency
  caching (`actions/setup-node`, `actions/setup-python`) to keep feedback fast.
  Distinct scanner versions, trust boundaries and input scopes are not
  automatically equivalent. Scheduled/manual security (`ci-security.yml`) prepares
  its own applicable dependencies and scanners (`validate-security.sh`,
  `scripts/validation/security.py dependency-audit`, and CodeQL for
  `actions, javascript-typescript, python`); an application check from a different event
  cannot silently discharge that obligation. On a pull request the
  `security-audit` job scans for secrets and runs the `zizmor`, `actionlint` and
  `bandit` hooks of `.pre-commit-config.yaml` on the changed files, or on all
  files when a scanner's configuration changed, because a bot or web edit runs no
  local hook.
- A skipped hook names a replacement whose event, branch, path, prerequisite,
  job and step execution conditions preserve execution and failure propagation
  for the adopted validation inputs. Hook existence or matching branches alone is
  insufficient. Production delivery validation owns these substitute claims;
  contract tests verify its detection. This checks the actual producer route,
  not installation recipes or setup ordering. This static check does not establish
  hosted execution, server enforcement or input/version equivalence.
- `pull_request_target`, deployment writes, generated branches, and other
  elevated trust boundaries require explicit architecture and approval review.
- A `workflow_run` diagnostic consumes allowlisted run metadata only. It does
  not check out or execute the completed run's head or download its artifacts.
  This repository has no such workflow: GitHub Actions already shows a failed run.
- A named evidence artifact fails when its producer creates no file. Secret
  scanner reports must be redacted by their producer and have bounded retention.
- The fixed PR coverage check needs a runner only after a successful quality
  job declares canonical applicability true. After canonical false, the summary
  records non-applicability and the named coverage job is skipped. Failed
  prerequisites and missing or invalid applicability schedule no coverage
  worker and fail the always-run result aggregate. The aggregate accepts skipped
  coverage as not applicable only after a successful quality job declares
  canonical false; selected coverage must succeed. Applicable coverage retains
  its candidate-bound report producer and threshold.
- Coverage consumes only a report the current producer run generated. A file
  that merely exists at the expected path, parses or passes the threshold does
  not stand for the current run. A pre-existing file with a future timestamp is
  no evidence of generation either, so compare file identity and state with
  their values before the producer run and exclude unchanged candidates.
  Automatic report discovery also excludes the example, template and build
  output paths that stack discovery excludes. When a report from such a path is
  needed, configure an explicit target path and confirm that the same producer
  run generated it.
  Application `test` and `test:coverage` merge into one producer only after the
  actual scripts, inputs, executed cases and the containment of their
  guarantees are confirmed. Neither the name nor a shared tool establishes
  equivalence, and the base template with no active application is not forced
  to run application checks.

###### 4. Release and deployment

- Template release promotion uses the Stage 05 release procedure and a reviewed branch
  based on `main`; a raw maintenance-history merge is not the release path.
- Workflows may create or update a PR but may not approve or merge their own PR.
- For the Obsidian plugin, a version tag without a `v` prefix matches
  `manifest.json` and `package.json`,
  points to a commit on `main`, and triggers `.github/workflows/plugin-release.yml`.
  The workflow builds and tests the plugin, creates a draft release, verifies that
  it contains `main.js`, `manifest.json` and `styles.css`, then publishes it.
  A failed asset check leaves the draft for recovery. In this derived plugin
  repository, `.github/workflows/plugin-release.yml` is the sole active release
  workflow; the template-only `release.yml` and `release-template-pr.yml`
  workflows are retired (and `workflow_roles.py` requires them only when
  `workspace_mode == "template"`). The template-specific producer and `v<SemVer>`
  rules below do not govern this plugin release.
- For template releases, dispatching the release producer, whose local entry is
  `scripts/setup/versioned-release.py`, and workflows, and observing their
  runs, fall under the standing delegation whose scope
  [Approval Boundaries](../04.quality/0001-approval-boundaries.md) (R7) states.
  A `v<SemVer>` tag or GitHub Release is still created only by that producer;
  a hand-made tag or release stays prohibited (a conduct rule, not enforced
  by the guard), and every hosted gate still
  applies. A release never deletes or moves a tag or a GitHub Release, and
  never deletes or overwrites a release asset (a conduct rule, not enforced
  by the guard). The two excluded actions, a forced merge and a direct push
  to `main` or `dev`, are listed in Approval Boundaries R10.
- No template release step pushes to `main` or `dev`; it publishes a work branch and
  opens a PR.
- Generated changes are staged before index-aware validation and validated
  before publishing their branch. An existing generated branch may advance only
  by normal fast-forward; an identical candidate tree is a no-op and divergence
  stops for manual reconciliation. Generated commits must not include CI-skipping
  markers. GITHUB_TOKEN-created PRs may await a
  maintainer's approval to run workflows; that approval starts checks and is
  separate from the human approving review required before integration.
- Applicable server build and deployment consumers run read-only format/lint
  checks on the candidate they consume, following Git Workflow phase ownership.
  Publication uses the canonical `lint-format` profile on its exact candidate.
  Reuse the consuming validation job when purpose, inputs and trust boundary
  are identical; do not add a second full QA run to integrated pushes. A format
  or lint violation stops that consumer without rewriting candidate bytes.
- A real deployment uses a protected environment or equivalent explicit human
  approval and has current release, rollback, and incident procedures.
- Stack-specific jobs remain conditional until derived-project intake declares
  the stack and its toolchain.
- For template releases, one explicitly dispatched producer owns release preparation and publication.
  The existing `scripts/setup/versioned-release.py` consumes the same schema for
  classification, including native Revert and breaking footers. Commitizen bump
  metadata is disabled so its message tooling cannot become a second version
  producer. Version choice still follows the reviewed public compatibility
  decision rather than automatic message-to-version inference.
  Preparation creates a reviewed `main`-target release-preparation PR from the
  main-based distribution candidate and commits its versioned `CHANGELOG.md`.
  Publication is a separate dispatch selecting that merged `main` version.
  Neither operation approves or merges the PR on its own.
- In template mode, `CHANGELOG.md` is canonical only on the template `main` release surface;
  in this derived plugin repository, `CHANGELOG.md` is updated on `main` in each reviewed
  release-preparation PR prior to pushing the matching numeric tag under R48.
  In both modes it must be reviewed and merged before publication; do not generate a dev
  changelog, amend the changelog after release as the normal path, or let tag
  pushes launch a second changelog/release producer.
- [Versioning](0009-versioning.md) owns what a version value means and when it
  increases; this policy owns how the tag and release are produced.
- Template publication binds one immutable `v<SemVer>` tag and its matching GitHub
  Release to the exact merged main release candidate. The version, changelog,
  release assets and target must agree. Reject an existing tag at another
  target without moving or deleting it; accept a retry only after verifying
  the existing target and matching release state. Creation races require the
  same re-read and exact comparison.
- Upload and verify assets on a draft Release before making it public. A
  failed preparation, missing asset or conflicting publication state stops
  publication with recoverable draft state and an explicit recovery record.
  Published assets and version tags are immutable; corrections use a new
  approved version. A tag alone proves neither QA nor successful publication.
- Automatic main-SHA tagging is retired prospectively. Existing identity tags
  and historical Task evidence remain unchanged. No integrated push, PR-close,
  or tag-push workflow creates a competing release tag or Release.

###### 5. Evidence boundaries

| Evidence | Proves | Does not prove |
| --- | --- | --- |
| Local command output | Checkout files and commands behaved as executed | Hosted run or server settings |
| Hook/runtime replay | Deterministic local adapter behavior | Human approval or branch protection |
| GitHub Actions run | The named hosted job ran for that ref | That the job is required by settings |
| Settings or API capture | Server-side configuration at capture time | Local checks passed |
| Human review or environment approval | The named authorization occurred | Automated checks passed |

Record pass, fail, skipped, cancelled, and unavailable outcomes accurately.
Commit SHAs may identify hosted runs or releases when operationally needed; do
not duplicate branch-head tracking in governance documents.

Generated release pull-request bodies come from the current pull-request
template plus explicit invocation context. They may list commands associated
with the run, but the body does not independently assert hosted success,
approval, integration, release, or deployment.

###### 6. Active automation

The active workflows are discoverable in `.github/workflows/**` and validated
from their files. Do not maintain a second frozen workflow inventory in code
or this policy. Only externally consumable evidence-lane identifiers and
display names are stable validation contracts. Add, remove, or rename a
workflow together with its script consumers, metadata documentation, and
validation coverage; adding an otherwise safe workflow does not require a
validator source edit.

Retire a one-off, legacy, deprecated, duplicate or excessive test, production
scanner, script or automation surface only after preserving its still-valid
invariant in the durable current
owner and tracing live callers across
`.github/**`, hooks, profiles, Skills and operations. The owning Task records
caller, event/trust scope, inventory classification and keep/change/delete
disposition, including evidence when no deletion is justified. Update consumers
and focused checks together; rare but live commands and distinct security or
environment observations remain. Filename age or apparent duplication is not
proof of obsolescence.

Housekeeping automation (such as `.github/workflows/stale.yml`) may label an inactive Issue or pull request, but
inactivity alone never closes, cancels or completes work. Its status belongs to
the owner and, for execution, the owning Task. PR metadata triage (such as
`.github/workflows/labeler.yml` running `.github/scripts/triage-pr-review.mjs`
from the trusted base SHA with `persist-credentials: false`, and
`.github/workflows/pr-lint.yml`) classifies PR size, high-risk surfaces, and
title grammar without altering merge authority.

Apply Quality Standards' necessity review to permanent checks as well as their
callers. A discontinued requirement receives its authorized retirement
disposition without a new substitute check. Preserve actual security producers,
required-tool failures and distinct trust-boundary observations. A scanner of
fixed historical vocabulary supplies no automatic proof of current authority.

Automation that is not a workflow is named here, because `.github/workflows/**`
cannot carry it. In template workspaces, `.readthedocs.yaml` asks Read the Docs
to run `bash scripts/ws.sh docs build` and publish the site that `mkdocs.yml`
writes to the registered preview root; it publishes documentation only (cutting
no release, approving nothing, and acting as neither an integration nor a
deployment path). In this derived plugin workspace, `.readthedocs.yaml` is
retired and not tracked. When such a file is present in a workspace, it
expresses intent only and does not prove that a hosted project is connected or
that a build ran; that remains a settings or run capture under the evidence
boundaries above.

##### Exceptions

A check may be conditionally absent only when its owning policy declares the
condition, such as no active application stack. Workflow security, human
approval, and protected-environment boundaries cannot be bypassed by a local
tool limitation.

###### Approval and Review

This policy records no separate approver for a conditionally absent check; its
owning policy declares the condition. A permitted integration exception is
scoped in its current Task under [Approval Boundaries](../04.quality/0001-approval-boundaries.md),
as section 2 states.

#### Enforcement

##### Mechanisms

###### Verification

Run affected workflow and metadata checks through
`python3 scripts/validation/delivery.py workflows` and
`python3 scripts/validation/delivery.py metadata`. Final-input evidence follows
Git Workflow and Quality Standards; use `bash scripts/ws.sh validate` when the
complete applicable scope is needed. For security-sensitive workflow changes
also run `bash scripts/qa/validate-security.sh`; for hosted claims capture the
actual run or settings evidence. Retained local evidence cannot substitute for
required hosted, generated-release or publication-candidate execution.

##### Limits

A green check neither substitutes for approval nor makes a failed required
check pass (section 1). Read-only token permissions alone do not isolate a
persistent runner, the worker label proves no isolation, and configuration
edits do not activate a worker (section 2). Installation cost, a recipe or
installation declarations establish neither availability nor successful
execution; installation recipes, setup-step order and package-install command
spelling have no separate static QA check (sections 2 and 3). The skipped-hook
static check does not establish hosted execution, server enforcement or
input/version equivalence (section 3). The ban on a hand-made tag or release
and on deleting, moving or overwriting a tag, Release or release asset is a
conduct rule, not enforced by the guard; a tag alone proves neither QA nor
successful publication (section 4). Each evidence type does not prove what the
evidence-boundaries table lists against it (section 5), and a tracked file such
as `.readthedocs.yaml` does not prove that a hosted project is connected or
that a build ran (section 6). Retained local evidence cannot substitute for
required hosted, generated-release or publication-candidate execution
(Verification).

#### Ownership

##### Owner

Governance Architect writes this policy, as its front matter records.
[Approval Boundaries](../04.quality/0001-approval-boundaries.md) requires approval before a Stage 00
policy changes authority, lifecycle, form, runtime route, permission, hook, or
model selection. This policy records no separate reviewer.

##### Review Triggers

The front matter `version` and `updated` fields identify this
policy's current revision. An amendment updates its affected consumers under the same scope, as
[Approval Boundaries](../04.quality/0001-approval-boundaries.md) requires.

###### Related Documents

- [Git Workflow](0003-git-workflow.md)
- [Quality Standards](../04.quality/0005-quality-standards.md)
- [Approval Boundaries](../04.quality/0001-approval-boundaries.md)
- [GitHub Repository Governance](0004-github-repository-governance.md)
- [Plugin Development and Delivery Workspace](../02.architecture/01.descriptions/0002-plugin-dev-and-delivery-workspace.md)
- [Operations procedures](../../05.operations/README.md)
