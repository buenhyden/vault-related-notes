---
title: "Remove Unused Tools"
version: "0.3.1"
type: "sdlc/task"
status: "in-progress"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0073-TSK-0001"
parent_ids: ["SPEC-0073-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Remove Unused Tools

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

Platform Engineer owns the change; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0073 | draft->approved | Project owner, 2026-12-30 (translated from Korean): remove the settings of unused languages, frameworks and tools, and the duplicate checks | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0073-remove-unused-tools/01.tasks/tsk-0001-remove-unused-tools.md |
| SPEC-0073-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): remove the settings of unused languages, frameworks and tools, and the duplicate checks | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0073-remove-unused-tools/01.tasks/tsk-0001-remove-unused-tools.md |

#### Execution Log

##### Work Performed

2026-12-31, before-state: `main` at `add8d04`. The change is on the branch `chore/remove-unused-tools`. One revert commit undoes it.

2026-12-31, change: the settings, scripts, forms, checks and tests of MkDocs, Graphify, pnpm, Yarn, Corepack, Docker and other languages are removed. Only npm remains as a package manager.

2026-12-31, secret scan: on eight made-up credentials Gitleaks alone missed two guessable passwords that the script's own scan found. With the added rule Gitleaks finds all eight and reports nothing in the tracked files, so the script's scan is removed.

2026-12-31, kept on purpose: the separate npm installation of the coverage job, because the whole job takes 17 seconds and the two jobs answer different questions; and the whitespace checks, because they look at the staged files, at the range of a pull request and at files to repair.

2026-12-31, delivery authority: the standing Git delegation covers the work branch, commits, push and an open pull request. The merge waits for the project owner's approval.

##### Blockers and Decisions

No blocker is open.

2026-12-31, independent review of the staged change: request changes, with one blocking finding. The new rule also matched ten lines of old commits, so the weekly scan of the whole history would have failed. All ten are made-up test values or variable names; `.gitleaksignore` lists their exact fingerprints. The other findings are applied too: three wrong statements in the guides and policies, tests for the allowlist check, a refusal instead of a skip for an unsupported lockfile, and leftover tool names.

2026-12-31, second independent review: request changes. A new test held a literal that the new rule reports; it is now built from parts. The evidence rows were too broad and are split, and the refusal of an unsupported lockfile has a test. The reviewer found the other corrections right.

2026-12-31, automated security review of the first commit: two findings, both applied. The exemptions covered a whole line, so a real credential beside an exempt value was not reported; they now match the value only. A credential typed only while resolving a merge conflict was not seen; `ci-security.yml` now also scans the files themselves on every pull request.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001; AC-0002 | WU1 | automated | RED: the two new tests on the code of `add8d04`; both fail | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_gitleaks_reports_a_guessable_credential_and_no_plain_name tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_security_installs_only_from_the_npm_lockfile` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001; AC-0002 | WU1 | automated | GREEN: the same two tests on the changed code; both pass | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_gitleaks_reports_a_guessable_credential_and_no_plain_name tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_security_installs_only_from_the_npm_lockfile` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0002 | WU1 | automated | The history of all branches and tags: no finding | Gitleaks 8.30.0 with `.gitleaks.toml` | `gitleaks git . -c .gitleaks.toml --log-opts=--all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | The staged change: no finding | Gitleaks 8.30.0 with `.gitleaks.toml` | `gitleaks git --pre-commit --staged -c .gitleaks.toml .` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | automated | An export of the tracked files: no finding | Gitleaks 8.30.0 with `.gitleaks.toml` | `gitleaks dir <export> -c .gitleaks.toml` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001; AC-0002 | WU1 | automated | The rule, the allowlist check of the security script, and the npm lockfile: 11 tests pass | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

- EVD-0002 resolves EVD-0001. The tests are `test_gitleaks_reports_a_guessable_credential_and_no_plain_name` and `test_security_installs_only_from_the_npm_lockfile` in `tests/template_contract/delivery/test_ci_boundaries.py`.
- The eight made-up credentials are kept outside the repository. A scan of their folder reports a finding in each of the eight files.
- Some contract tests cannot run on Windows. The same ones fail on the code before the change, so hosted CI on Linux decides them.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await independent review and hosted CI | none | Platform Engineer | none |
| AC-0002 | undecided | pending | none | Await independent review and hosted CI | none | Platform Engineer | none |

##### Remaining Conditions

Independent review, hosted CI and the project owner's approval of the merge are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Platform Engineer, for the review and hosted CI; then the project owner, for the merge.
