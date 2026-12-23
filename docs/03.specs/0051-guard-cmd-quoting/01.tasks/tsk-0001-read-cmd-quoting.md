---
title: "Guard Reading of cmd Scripts"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0051-TSK-0001"
parent_ids: ["SPEC-0051-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Guard Reading of cmd Scripts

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
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Final candidate | `9bc28997844b40dd676e6d3f66f1d2f571019a16` | The commit that this acceptance covers |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0051 | draft->approved | Project owner, 2026-12-22 and 2026-12-23: check, improve and update the hooks, review and handle the PowerShell coverage of the guard, and carry the work through pull request and merge | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0051-guard-cmd-quoting/01.tasks/tsk-0001-read-cmd-quoting.md |
| SPEC-0051-PLAN-0001 | draft->approved | Project owner, 2026-12-22 and 2026-12-23: check, improve and update the hooks, review and handle the PowerShell coverage of the guard, and carry the work through pull request and merge | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0051-guard-cmd-quoting/01.tasks/tsk-0001-read-cmd-quoting.md |

#### Execution Log

##### Work Performed

2026-12-23, before-state: `main` at `c769d58`. Work branch `fix/guard-cmd-quoting`. An automated security review of an earlier push reported two forms that got no decision, and both were reproduced: a single-quoted operator, as in `echo 'x&git' push origin main` after `cmd /c`, and a comment sign before the operator, as in `cmd /c "echo # & git push origin main"`. The guard read both with the quoting rules of a POSIX shell. A revert commit restores that state.

2026-12-23, WU1: the guard also reads the script with `'` and `^` dropped and `#` as a plain character, with each argument that holds a space in double quotes, and without one pair of quotes around the whole script. An unmatched `)` no longer stops the reading with an error; a line that names a push or a merge still asks when a reading that the earlier guard also made holds the bracket, unless something is denied. A `git commit` message that only names a push still gets no decision.

2026-12-23, WU1, correction after the merge: the review of the completion record found that `cmd /c "echo )) & ( git push origin docs/x )"` no longer asked, although a shell can run it. A bracket that opened after the unmatched one hid the mark. The guard now marks every unmatched `)` where it stands, so such a line asks again unless something is denied. A push to `main` in that form was denied in the merged version and after the correction.

2026-12-23, checks on the pull requests: the hosted run 51244932309, job 158290113924, tested the first merged version and is EVD-0006. The hosted run 51252793561, job 158315981886, tested the merge of the final candidate into `5777824` and is EVD-0009.

2026-12-23, acceptance: the project owner instructed (translated from Korean) to approve the results of SPEC-0050, SPEC-0051 and SPEC-0052 and to complete the three Tasks. That accepts every criterion of this Task. The correction followed that instruction and restores what AC-0002 already required; the project owner is told of it with the result.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The new test against the earlier guard | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard -k test_cmd_quotes` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0002 | AC-0001 | WU1 | automated | The change on `c769d58`, 44 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0001 |
| EVD-0003 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | review | The change on `c769d58` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | review | The change on `c769d58` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0006 | AC-0001 | WU1 | automated | The whole suite on the merge commit `03f49dd` with the first merged version, 215 modules and 2593 tests | hosted `contract-tests` job, Linux, four parallel jobs instead of the default eight | `python3 scripts/qa/contract-shards.py --jobs 4` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0007 | AC-0002 | WU1 | review | The first merged version, `a79930f` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | The corrected guard, 44 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | The whole suite on the merge commit `7b57735` with the corrected guard, 215 modules and 2593 tests | hosted `contract-tests` job, Linux, four parallel jobs instead of the default eight | `python3 scripts/qa/contract-shards.py --jobs 4` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0010 | AC-0002 | WU1 | review | The corrected guard | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0007 |
| EVD-0011 | AC-0002 | WU1 | review | The resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0002 resolves EVD-0001: the same test passes on the changed guard.

EVD-0003 found that an unmatched `)` in an added reading stopped the guard with an error, so that a denied push only asked. It also named two more forms of the same class, an escaped double quote and quotes around the whole script. All three are corrected and tested.

EVD-0004 and EVD-0005 are one independent review of the corrected change. It confirms that EVD-0002 resolves EVD-0001 and that no verdict became weaker for a command that Bash accepts. EVD-0007 later disproved that second point. A comparison of about 59,000 random commands on the earlier and the changed guard found no denial and no question that became weaker. The reviewer compared 58,302 more lines with brackets: 88 lines, such as `)) ( git push`, no longer ask, and Bash refuses to parse every one of them. AC-0002 says "that a shell can run" for that reason. EVD-0009 is the hosted run of the whole suite on the corrected guard.

EVD-0007 found that the version which EVD-0005 approved did not meet AC-0002: an unmatched `)` followed by an opening bracket gave no decision where the earlier guard asked. EVD-0010 is the later independent review of the correction and approves it. The exception for the 88 lines above applied to the first merged version only; each of them holds an unmatched `)`, so it asks again. A comparison of 200,690 decisions on random commands with many brackets found none weaker than on the earlier guard, and the same comparison found 42 weaker decisions in 24,296 on the first merged version. The reviewer found by reading one kind of line whose denial becomes a question, `) ( cd ../onmain ) ) ( ( git push )`, which Bash cannot parse.

EVD-0011 is a separate independent review of this record. It confirms that EVD-0005 resolves EVD-0003, because the later review approved the corrections named there, and that EVD-0010 resolves EVD-0007. The reviewer did not run the tests.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0004; EVD-0008; EVD-0009 | EVD-0002 resolves EVD-0001 (independent review EVD-0004), and the corrected guard passes the same tests; accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0005; EVD-0010; EVD-0011 | EVD-0005 resolves EVD-0003 and EVD-0010 resolves EVD-0007 (independent review EVD-0011); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |

##### Remaining Conditions

The guard still reads plain forms only; its docstring lists the forms that it does not read.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
