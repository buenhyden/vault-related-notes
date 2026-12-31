---
title: "Removal of the Implemented Designs"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "System Architect"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0076-TSK-0003"
parent_ids: ["SPEC-0076-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Removal of the Implemented Designs

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0003, and the part of AC-0002 left to WU3, through the Plan's Work Unit (`WU3`).

##### Inputs and Authority

###### Ownership

System Architect owns the change; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |
| Final candidate | `59d844bc4d11710dc1d1f657499e7866010a355d` | Hosted CI and independent review |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| none | none | none | none | none |

#### Execution Log

##### Work Performed

2026-12-31: the Adoption Boundaries of `WS-AD-0003` now name the owners of the ten requirements, and `REQ-0001` repeats them. This Spec cites `WS-AD-0003`. `scripts/lib/policy_paths.py` maps the five former paths and numbers. `DESIGN.md` and the guide of Stage 02 name the current documents, and the five documents are deleted.

2026-12-31, tests: Stage 02 holds no document now, and ten test files read a real decision or an empty map. They use a synthetic decision, `tests/template_contract/fixtures/document-contracts/decision.txt`, or another current document. The reachability test also covers `WS-ADR` numbers.

2026-12-31, finished packages: they keep their text and also their links. A first trial changed the links in 27 finished Specs, and `documents.py lifecycle` refused each one as changed after its Task. The link check reads a former path through the map, so no change is needed; the Documentation Protocol now says this. On GitHub such a link leads to a missing file, and the Git history shows the former text.

2026-12-31, not moved: the search command, its settings and output format, the Qdrant client and the steps of the index update, because the code is gone; the lists of functions, commands and interface features, because the code, `DESIGN.md` and `README.md` show them, and two small ones only the code: the filter stays usable when nothing matches, and typed settings are saved on leaving the field; the review and version history, because Git keeps it; the test and coverage figures, because `package.json` and `WS-AD-0002` state them.

2026-12-31, comparison before the deletion: the independent reader found one valid sentence that no current document had, that the token goes into the request header only. It is in `WS-AD-0003` now. The reader also asked for three corrections of the Spec, the Plan and this record; they are made. `REQ-0001` still names the developer console for messages, although the code does not use it. That wording is older than this change and stays for its owner.

2026-12-31, first hosted run of PR #85: three contract tests failed. Two counted the new sample decision of the tests as an ungoverned document; it is a text file now. One took its index row from the emptied Stage 02 and takes it from Stage 05 now. The selection of tests that ran before the commit did not hold these three.

2026-12-31, second comparison: approved, including the deletion. The reader found that the test fix weakens no check.

2026-12-31, hosted CI passed for `fe7633a`, with both contract test groups: https://github.com/buenhyden/vault-related-notes/actions/runs/52911952498

2026-12-31, PR #85 is closed without a merge. Its last commit completed this Task, and hosted CI refused the package. This branch starts from `fe7633a`, before that commit.

###### Removed Documents

The deleted text is at commit `714640795ab3d0f9310f7b702bdbcfe35ac473f4` of `main`. For each document, the text read back from that commit has the same Git blob as the deleted file. `git checkout 7146407 -- <path>` restores it.

| Former path | Blob | Current document |
| --- | --- | --- |
| `docs/02.architecture/01.descriptions/0001-vault-related-notes-architecture.md` | `52a15a189aa00133758874702f564e713458964e` | WS-AD-0003 |
| `docs/02.architecture/02.decisions/0029-plugin-build-and-delivery.md` | `696cd6b8b9a7705110fab4c3f7e695dc8f0c05f4` | WS-AD-0003 |
| `docs/02.architecture/02.decisions/0030-confirmed-index-update.md` | `dda51795aac6678ebe12351e9515d7d6b2064fd2` | WS-ADR-0001 |
| `docs/02.architecture/02.decisions/0031-wiki-search-source.md` | `82e01e2d55dd3abdfd8f4fad58d8441f62f030ea` | WS-ADR-0001 |
| `docs/02.architecture/02.decisions/0032-wiki-only-search.md` | `984a70f0cdb2e1eb2a1855bb3ad6e4145f7c78cc` | WS-ADR-0001 |

###### Authority Rebase

| Task | Proof | Rebased | Review |
| --- | --- | --- | --- |
| SPEC-0076-TSK-0001 | 7d1554940c46077409b7f1b53f7d056e43c02697 | 59d844bc4d11710dc1d1f657499e7866010a355d | EVD-0012 |
| SPEC-0076-TSK-0002 | 3ecd0f7630419309de2b11f512c2b3d84c32a9ca | 59d844bc4d11710dc1d1f657499e7866010a355d | EVD-0012 |

##### Blockers and Decisions

SPEC-0076-TSK-0002 is merged. The project owner approved the deletion of these five documents in the last of the three pull requests on 2026-12-31 and named no hold.

2026-12-31, open blocker: this Task cannot be completed under the present check of a whole package. The Plan's Work Unit table changed after SPEC-0076-TSK-0001 was completed, and the check compares it with the state at the completion of each Task. The present Plan fails for SPEC-0076-TSK-0001, and the earlier one fails for SPEC-0076-TSK-0002. Both Tasks are frozen. SPEC-0076-TSK-0002 also accepted its part of AC-0002, which may have one deciding Task only.

- Evidence: https://github.com/buenhyden/vault-related-notes/actions/runs/52913059550
- Required authority: the project owner, for a change of the check or of the rule. The question went to the maintainers of the template.
- Recovery trigger: a decision on the rule. Until then the work is on `main` and this Task stays in progress.

2026-12-31, decision of the project owner: merge the deletion with this Task in progress.

2026-12-31, way out: Documentation Protocol lets another Task of the package move the proof commit of a completed Task with an `Authority Rebase` row that points at a passed review. It also says: "an actual change of duty in a Criterion, Work Unit or observation row is never exempted through this path". A first draft split AC-0002. The independent review refused it, because the criterion of SPEC-0076-TSK-0002 would have changed. Now AC-0002 stays word for word, and AC-0003 is added for the content of WU3, which this Task decides.

2026-12-31, decisions of the project owner, with that sentence in view:

- "Change of duty" means the duty of the Task whose proof moves. The rows of WU2 and WU3 are no duty of SPEC-0076-TSK-0001, and the row of WU3 is no duty of SPEC-0076-TSK-0002. The other differences change no duty either: the traceability rows name `WS-AD-0003` for `AD-0001`, SPEC-0076-CHK-0002 names a second evidence, and the scope and constraints say that links of finished packages stay and that WU3 takes a further pull request; the Evidence Plan names which Task decides which criterion; and, since SPEC-0076-TSK-0001 only, WU2 also moved the two diagrams of the plugin.
- SPEC-0076-TSK-0002 holds the only decision row for AC-0002 and accepted the part of WU2. The deletion, the links and the statements that WU3 moved are the content of AC-0003, which this Task decides. The project owner accepts AC-0002 as met in full on both decisions together, on condition that an independent review of the commit with the changed Spec and Plan confirms all of AC-0002, also that it matches the implementation and has one owner, which AC-0003 does not repeat.
- The protocol says that a Task may place one row. It is read as one row for each completed Task, as `scripts/lib/task_rebase_v7.py` does. The review evidence is that of an independent reader whom the project owner's approval requires, and not an approval by the project owner.

2026-12-31, second comparison from the beginning, by a reader who did not rely on the first: refused. Three valid statements of `AD-0001` were in no current document: the answer to an HTTP status outside 2xx, what drops the kept answers, and that a link counts in either direction. `README.md` left out that opening the panel asks the Wiki. All four are corrected against the code, with four smaller points: the decision names the owner of the present behavior, the origin of the contract is kept, and `WS-AD-0001` and `WS-AD-0002` name `WS-AD-0003`. Left for their owners, older than this change: `REQ-0001` names the developer console, and `WS-AD-0002` says that all six workflows install with `npm ci`.

2026-12-31, blocker resolved: `59d844b` holds the final Spec and Plan, the corrections of the second comparison and AC-0003. The reader approved AC-0002 in full, AC-0003 and both rows of Authority Rebase in substance, and then the last corrections and this completion. The condition of the project owner is met.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU3 | review | The tree without the five documents; not started | independent reader | not run | n/a | NOT_RUN | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU3 | automated | RED: the tests of `7146407` on the tree without the five documents | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_decision_reachability` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0002 | WU3 | automated | GREEN: the changed tests on this change | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_decision_reachability` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0002 |
| EVD-0004 | AC-0002 | WU3 | automated | The owners of the requirements agree | Python 3.14, Windows 11 | `python scripts/validation/docs_relations.py` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU3 | automated | Every link, with finished packages unchanged | Python 3.14, Windows 11 | `python scripts/validation/documents.py cross-links` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU3 | automated | Every governed document | Python 3.14, Windows 11 | `python scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0002 | WU3 | review | The five deleted documents against the current ones and the code, after the corrections of the second comparison | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0008 | AC-0003 | WU3 | automated | RED: the tests of `7146407` on the tree without the five documents | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_decision_reachability` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0003 | WU3 | automated | GREEN: the present tests on the tree without the five documents | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_decision_reachability` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0008 |
| EVD-0010 | AC-0003 | WU3 | automated | Every link, with finished packages unchanged | Python 3.14, Windows 11 | `python scripts/validation/documents.py cross-links` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0003 | WU3 | automated | Parallel contract test suite on PR #88 candidate `59d844b` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52923940536 | true | none |
| EVD-0012 | AC-0003 | WU3 | review | The deletion, the owners, the differences of the Spec and the Plan since SPEC-0076-TSK-0001 and SPEC-0076-TSK-0002, and both Authority Rebase rows, at 59d844b | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0013 | AC-0002 | WU3 | review | Final review of the last corrections and of this completion | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0014 | AC-0003 | WU3 | review | Final review of the last corrections and of this completion | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0015 | AC-0003 | WU3 | automated | Serial contract test suite on PR #88 candidate `59d844b` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52923940536 | true | none |

##### Resolution Links

- EVD-0003 resolves EVD-0002.
- EVD-0001 stands for the independent comparison; its result gets a new row when it is finished.
- EVD-0007 resolves EVD-0001, final independent review EVD-0013.
- EVD-0009 resolves EVD-0008, final independent review EVD-0014.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0003 | accept | accepted | EVD-0009; EVD-0010; EVD-0011; EVD-0012; EVD-0014; EVD-0015 | EVD-0009 resolves EVD-0008 (final independent review EVD-0014) and EVD-0007 resolves EVD-0001 (final independent review EVD-0013); accepted under the project owner's instruction (2026-12-31) | project owner | System Architect | none |

##### Remaining Conditions

No condition blocks completion. The two rows under Authority Rebase and AC-0003 resolve the blocker. The commit that completes this Task needs its own hosted run before the merge.

#### Handoff

##### Promotion Receipt

The two documents are on `main` since SPEC-0076-TSK-0002; this Task adds the owners of the requirements and the corrections of the second comparison.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPEC-0076-PLAN-0001-PRM-0001 | The structure, invariants, failure behavior and accepted risks of the plugin, and the owners of its requirements | `docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md` | Context (Adoption Boundaries), Structure, Runtime and Verification | 59d844bc4d11710dc1d1f657499e7866010a355d | yes | PASS | project owner | none |
| SPEC-0076-PLAN-0001-PRM-0002 | The Wiki is the only search source | `docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md` | Decision | 59d844bc4d11710dc1d1f657499e7866010a355d | yes | PASS | project owner | none |

##### Next Owner

System Architect.
