---
title: "Python Checks"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0075-TSK-0001"
parent_ids: ["SPEC-0075-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Python Checks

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
| SPEC-0075 | draft->approved | Project owner, 2026-12-31 (translated from Korean): unify the Python linter and formatter on Ruff and ty, clean up duplicate checks and set up as AI agent hooks what can work as a hook; and approval of a pull request that turns on the ty rules without findings | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0075-python-checks/01.tasks/tsk-0001-python-checks.md |
| SPEC-0075-PLAN-0001 | draft->approved | Project owner, 2026-12-31 (translated from Korean): unify the Python linter and formatter on Ruff and ty, clean up duplicate checks and set up as AI agent hooks what can work as a hook; and approval of a pull request that turns on the ty rules without findings | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0075-python-checks/01.tasks/tsk-0001-python-checks.md |

#### Execution Log

##### Work Performed

2026-12-31, before-state: `main` at `9613e0e`. The change is on the branch `chore/python-ruff-ty`. One revert commit of the merge undoes it.

2026-12-31, comparison before the removal: a file with unsafe code was given to Bandit `1.9.4` and to Ruff. Ruff has a rule for each finding of Bandit there. One is narrower: Ruff finds `paramiko.exec_command()`, but not `exec_command()` on a client in a variable. No file here uses `paramiko`. The project owner was told.

2026-12-31, Ruff: 98 unused imports and 40 other findings were fixed or got a marker with the rule. Modules that import names only to hand them on are named in `.ruff.toml`. 454 markers for rules that are off were removed; their reasons stay as comments.

2026-12-31, ty: 946 findings, none of them an unknown name or module. The rules with findings are off, each with its count. The rule for missing attributes stays on, apart from 20 named files, because it found a real fault of this change: an import that Ruff removed from `workflow_roles.py` was used through the module.

2026-12-31, hosted workflow: the security job runs Ruff and ty in the step that ran Bandit, for pull requests and for the weekly run. The second Bandit run in `validate-security.sh` and its installation are gone.

2026-12-31, delivery authority: the standing Git delegation covers the work branch, commits, push and an open pull request. The merge waits for the project owner's approval.

##### Blockers and Decisions

No blocker is open.

2026-12-31, independent review of the staged change: request changes, with two blocking findings, both fixed. The weekly security job kept a pip cache although nothing there installs with pip any more, which could fail the job after its checks. The policy that owns the edit check did not name Ruff.

2026-12-31, minor findings, applied: the edit check ignores a Ruff that cannot run and keeps all its commands within the time of the hook, a change of `ty.toml` counts as high risk, AC-0001 names the exceptions, and the guide lists ty. The versions of PyYAML and jsonschema in the ty hook repeat `scripts/setup/validation-env.in`; a comment in the hook says so.

2026-12-31, second independent review: approve. Both blocking findings are resolved; two texts now also name a Ruff that cannot run. The weekly job runs only on a schedule or by hand, so the pull request does not show it.

2026-12-31, hosted CI passed for `fa586a1`, with both contract test groups. After its approval the reviewed text changed in two sentences, which the reviewer had proposed, and in one blank line.

2026-12-31, merge authority: the project owner approved merging pull request 82 into `main` after CI passes again, deleting its branch, and one run of the security workflow on `main`.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | RED: the files of `9613e0e` with the new settings; 138 findings | Python 3.14, Ruff 0.17.8, ty 1.5.0, Windows 11 | `ruff check scripts tests .github` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | GREEN: every Python file of this change | Python 3.14, Ruff 0.17.8, ty 1.5.0, Windows 11 | `pre-commit run ruff-check --all-files` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | RED: this change without the import in `workflow_roles.py`; 9 findings | Python 3.14, Ruff 0.17.8, ty 1.5.0, Windows 11 | `ty check` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | GREEN: every Python file of this change | Python 3.14, Ruff 0.17.8, ty 1.5.0, Windows 11 | `pre-commit run ty --all-files` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0005 | AC-0002 | WU1 | automated | RED: the new test on the edit check of `9613e0e`; no check for a Python file | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_edit_check_hook` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU1 | automated | GREEN: the same tests on the changed edit check: 6 pass | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_edit_check_hook` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0005 |
| EVD-0007 | AC-0001 | WU1 | automated | The contract of the hosted workflows | Python 3.14, Windows 11 | `python scripts/validation/delivery.py workflows` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | review | Independent review of the change in `fa586a1`: 0 blocking; EVD-0002 resolves EVD-0001, EVD-0004 resolves EVD-0003 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0002 | WU1 | review | Independent review of the change in `fa586a1`: 0 blocking; EVD-0006 resolves EVD-0005 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | ty on all Python files, after Ruff on the changed ones, on PR #82 candidate `fa586a1` | GitHub-hosted Ubuntu, Python 3.14.11 | `pre-commit run ty` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52884235765 | true | none |
| EVD-0011 | AC-0002 | WU1 | automated | Parallel contract test suite on PR #82 candidate `fa586a1` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52884235578 | true | none |
| EVD-0012 | AC-0002 | WU1 | automated | Serial contract test suite on PR #82 candidate `fa586a1` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52884235578 | true | none |

##### Resolution Links

- EVD-0002 resolves EVD-0001, EVD-0004 resolves EVD-0003, and EVD-0006 resolves EVD-0005.
- ty also reported a planted unknown name, a missing argument and an unknown module in a test file that gets its names with `import *`.
- The edit check was run by hand on a Python file with an unused import and an unknown name: exit 2, and the file stayed unchanged.
- Some contract tests cannot run on Windows. The affected test files gave the same failures on `9613e0e` and on this change, on the same computer. Hosted CI on Linux decides them.
- `EVD-0002` resolves `EVD-0001` and `EVD-0004` resolves `EVD-0003`: the independent review `EVD-0008` confirmed it.
- `EVD-0006` resolves `EVD-0005`: the independent review `EVD-0009` confirmed it.
- `EVD-0010` to `EVD-0012` record the hosted runs. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0004; EVD-0007; EVD-0008; EVD-0010 | EVD-0002 resolves EVD-0001; EVD-0004 resolves EVD-0003 (independent review EVD-0008); accepted under the project owner's instruction (2026-12-31) | project owner | Platform Engineer | none |
| AC-0002 | accept | accepted | EVD-0006; EVD-0009; EVD-0011; EVD-0012 | EVD-0006 resolves EVD-0005 (independent review EVD-0009); accepted under the project owner's instruction (2026-12-31) | project owner | Platform Engineer | none |

##### Remaining Conditions

No condition blocks completion. The scheduled security job does not run on a pull request; Platform Engineer runs it once on `main` after the merge.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Platform Engineer, for the merge and the run of the security workflow on `main`.
