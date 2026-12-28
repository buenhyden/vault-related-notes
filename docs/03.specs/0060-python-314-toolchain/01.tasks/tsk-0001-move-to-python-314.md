---
title: "Python 3.14 and Current Tools"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Governance Architect"
updated: "2026-12-28"
layer: "specs"
artifact_id: "SPEC-0060-TSK-0001"
parent_ids: ["SPEC-0060-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Python 3.14 and Current Tools

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit.

##### Inputs and Authority

###### Ownership

Governance Architect owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | medium | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |
| Final candidate | `a0e203cd5e5c24ca39872f64a435c68a4a1b820d` | The commit that this acceptance covers |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0060 | draft->approved | Project owner, 2026-12-28 (translated from Korean): Python 3.14, hold the TypeScript version update, and the rest as recommended. This answered the request to change the files in the agreed scope, Environment Readiness included, rebuild the local environment, install Python 3.14 in WSL, commit and push a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0060-python-314-toolchain/01.tasks/tsk-0001-move-to-python-314.md |
| SPEC-0060-PLAN-0001 | draft->approved | Project owner, 2026-12-28 (translated from Korean): Python 3.14, hold the TypeScript version update, and the rest as recommended. This answered the request to change the files in the agreed scope, Environment Readiness included, rebuild the local environment, install Python 3.14 in WSL, commit and push a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0060-python-314-toolchain/01.tasks/tsk-0001-move-to-python-314.md |

#### Execution Log

##### Work Performed

2026-12-28, before-state: `main` at `130ff48`. Work branch `chore/python-3.14` starts there. A revert commit restores that state. The approval does not cover the merge or a release.

2026-12-28, reason: the interpreter behind the local environment was gone, so no commit hook could run, and PyYAML 6.0.1 has no wheel for Python 3.14. The newest Python on the computer is 3.15.3; the project owner chose 3.14.

2026-12-28, WU1, versions: Python 3.12 to 3.14.11, PyYAML 6.0.1 to 6.0.5, jsonschema 4.10.3 to 4.26.0, pre-commit 4.6.2 to 4.7.0, ruff 0.16.6 to 0.17.8, check-jsonschema 0.37.2 to 0.40.0, commitizen 4.15.1 to 4.21.2, pip-audit 2.9.0 to 2.10.1 and oxlint 1.98.0 to 1.100.0. Node is pinned at 26.15.1, and TypeScript stays at 7.0.2.

2026-12-28, WU1, code: Ruff wrote the Python 3.14 form of the exception clauses and replaced 20 older idioms. Two schema checks moved from the deprecated `RefResolver` to `referencing`. The check of the form definitions printed the same output with jsonschema 4.10.3 before and 4.26.0 after the change.

2026-12-28, ES2025: during the work the project owner asked for ES2025 everywhere, so the type check and the plugin build moved from ES2022 and ES2023. The built `main.js` equals the one of release 0.5.4 byte for byte.

2026-12-28, annotations: Python 3.14 evaluates annotations later and refuses a direct binding inside one. The path validator keeps the earlier model, and its tests now state both facts. An annotation that is read after a rebinding could pass that model. The one file that the validator governs defers its annotations, so the limit does not reach it.

2026-12-28, guards: the guard hooks first kept Python 3.11 syntax, because a guard that cannot parse lets the call through. The project owner then asked for Python 3.14 there too. The exception and its test were removed, and Provider Support names the new version.

2026-12-28, local environment: `.workspace-env/venv` was not made by `ws env`, so it moved to `.workspace-env/venv.old-py312`, and a new one with Python 3.14.11 was installed from the lock. `.venv`, which the repository does not manage, moved to `.workspace-env/dotvenv.old-py312` and was rebuilt the same way. WSL received Python through uv, and the project owner updated it to 3.14.11 and pointed `python3` to it.

2026-12-28, exact versions: the project owner then set Python 3.14.11, Node 26.15.1 and ES2025 for the whole workspace and for CI, each open to later updates, and asked WSL to use the Python of uv and not the 3.12.3 of Ubuntu. `ws env` refused a Python outside `/usr`, so it now accepts one and shows only its `bin` and `lib` to the sandbox, read-only. Environment Readiness states this. Ubuntu keeps `/usr/bin/python3` for its own tools.

2026-12-28, delivery: the branch is pushed and pull request 63 is open. The coverage job and both contract-test jobs of the hosted run on the merge of the final candidate into `130ff48` passed (EVD-0015 to EVD-0018), and so did the job that runs the selected checks (EVD-0022).

2026-12-28, acceptance: the project owner instructed (translated from Korean) to accept the result of SPEC-0060, to commit and push the completion record on the work branch `chore/python-3.14` and, after CI passes, to merge pull request 63 into `main` with a merge commit. That accepts both criteria of this Task with the limits that were reported to the project owner.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The first version of the change, 211 parallel and 5 serial modules | Python 3.14.8, WSL Ubuntu 24.04 | `python3 scripts/qa/contract-shards.py` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The final Python files, 2494 parallel tests with 3 failures | Python 3.14.11, Node 26.13.1, WSL Ubuntu 24.04 | `python3 scripts/qa/contract-shards.py --part parallel` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | The final files, the two modules of those 3 failures, 36 tests | Python 3.14.11, Node 26.15.1, WSL Ubuntu 24.04 | `python3 -m unittest tests.template_contract.runtime.test_execution_resources tests.template_contract.profiles.test_pr_plan_contract` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001; EVD-0002 |
| EVD-0004 | AC-0001 | WU1 | automated | The final files, 126 serial tests with 1 failure | Python 3.14.11, Node 26.15.1, WSL Ubuntu 24.04 | `python3 scripts/qa/contract-shards.py --part serial` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | The final files, that test alone, 4 of 4 runs | Python 3.14.11, Node 26.15.1, WSL Ubuntu 24.04 | `python3 -m unittest tests.template_contract.runtime.test_parallel_dispatch.DispatchTests.test_an_expired_lease_rejects_the_late_result` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0004 |
| EVD-0006 | AC-0001 | WU1 | automated | The final files, the version and environment tests, 80 tests | Python 3.14.11, Node 26.15.1, WSL Ubuntu 24.04 | `python3 -m unittest tests.template_contract.workspace.test_workspace_version_drift tests.template_contract.setup.test_validation_env` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | Lint, type check and all 66 plugin tests with coverage | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | `main.js` 96.76% with floor 90%, `src/core.ts` 100% | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | The isolated check with the toolset built from the Python of uv | Python 3.14.11, WSL, bubblewrap | `python3 scripts/setup/validation-env.py selftest` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | Every Python file, 0 skipped | bandit 1.9.4 on Python 3.14.11 | `pre-commit run bandit --hook-stage pre-push --all-files` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0012 | AC-0002 | WU1 | review | The corrected change | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0011 |
| EVD-0013 | AC-0002 | WU1 | review | The exact versions and the sandbox change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0014 | AC-0002 | WU1 | review | The narrowed sandbox change | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0013 |
| EVD-0015 | AC-0001 | WU1 | automated | All 66 plugin tests on the merge commit `d6d9a4e`, none skipped, with coverage | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52301086773 | true | none |
| EVD-0016 | AC-0001 | WU1 | automated | `main.js` 96.76% with floor 90%, total 100%, on the merge commit `d6d9a4e` | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52301086773 | true | none |
| EVD-0017 | AC-0001 | WU1 | automated | The parallel part of the contract tests on the merge commit `d6d9a4e`: 211 modules and 2494 tests with 180 skipped | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52301086773 | true | EVD-0001; EVD-0002 |
| EVD-0018 | AC-0001 | WU1 | automated | The serial part of the contract tests on the merge commit `d6d9a4e`: 5 modules and 126 tests with 23 skipped | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52301086773 | true | EVD-0001; EVD-0004 |
| EVD-0019 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0020 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0021 | AC-0001 | WU1 | automated | `main.js` built from the final candidate and `main.js` of release 0.5.4 | Node 26.15.1, esbuild 0.28.2, Windows 11 | `cmp main.js "$RELEASE_DIR/main.js"` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0022 | AC-0001 | WU1 | automated | The checks that the pull request plan selects, on the merge commit `d6d9a4e` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52301086773 | true | none |

##### Resolution Links

EVD-0001 failed for three reasons. A PyYAML constant still named 6.0.1. Three tests described how Python 3.12 evaluates annotations. One test of the environment needs its packages in the interpreter itself, as in CI, and not in a virtual environment. All three pass in the hosted runs EVD-0017 and EVD-0018, which together resolve EVD-0001. EVD-0003 also names EVD-0001, but it ran none of these tests, so this record does not rely on that claim.

EVD-0002 and EVD-0004 ran while another workspace ran its own tests on the same computer, at a load of 16 to 24 on 8 processors. The failures are in tests that measure time limits and process ends. The code of `130ff48` failed two of the three tests of EVD-0002 in the same way under that load. An earlier serial run failed 16 tests, because a test run of that other workspace, which this work had stopped by mistake, still held the shared capacity; it is not counted here. EVD-0003 repeats the two modules of the failures in EVD-0002, and EVD-0005 repeats the one test that failed in EVD-0004. So each failed test passed later on the final code, but no single local run passed as a whole. The two hosted jobs together are that whole run, and they passed, with 180 and 23 tests skipped (EVD-0017, EVD-0018).

After EVD-0002 only the Node version changed, from 26.13.1 to 26.15.1. EVD-0003 to EVD-0008 ran after it, and so did the 222 delivery tests, which passed.

EVD-0010 replaces an earlier pass that meant nothing: the hook reused a Python 3.13 environment and skipped 50 files that it could not parse.

EVD-0011 found the PyYAML constant and the skipped files. EVD-0012 is the review after both were corrected. EVD-0013 found that a Python installed straight into `~/.local` would show all of that directory to the sandbox. The sandbox now shows only `bin` and `lib` of that Python. EVD-0014 is the review after that correction; its remarks on wording are applied. The reviewers read the files and ran no test. They did not cover the later import cleanup, the Python setup of the coverage job and Node 26.15.1.

EVD-0019 and EVD-0020 are the last independent review. It read this record and the files of those three later changes, and an excerpt of the hosted logs, and it ran no test. It asked for the resolution of EVD-0001 by the hosted runs and for EVD-0021 and EVD-0022, and it did not see the output of those two rows.

The selected checks of EVD-0022 include the document contracts of 292 documents, the links, the lifecycle and its transitions, and the workflows.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0003; EVD-0005; EVD-0006; EVD-0007; EVD-0008; EVD-0009; EVD-0010; EVD-0015; EVD-0016; EVD-0017; EVD-0018; EVD-0019; EVD-0021; EVD-0022 | EVD-0017 and EVD-0018 together resolve EVD-0001; EVD-0003 and EVD-0017 resolve EVD-0002; EVD-0005 and EVD-0018 resolve EVD-0004 (independent review EVD-0019); accepted by the project owner's instruction (2026-12-28) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0012; EVD-0014; EVD-0020 | EVD-0012 resolves EVD-0011 and EVD-0014 resolves EVD-0013 (independent review EVD-0020); accepted by the project owner's instruction (2026-12-28) | project owner | Governance Architect | none |

##### Remaining Conditions

No condition blocks completion. The limits below were reported to the project owner before the acceptance. On Python 3.13 or older the guard hooks do not start, so they do not stop a direct push to `main` or a forced merge. No whole run of the contract tests passed on the local computer. The plugin does not change, so no release follows.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
