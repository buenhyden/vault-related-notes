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

Implement AC-0002 through the Plan's Work Unit (`WU3`).

##### Inputs and Authority

###### Ownership

System Architect owns the change; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| none | none | none | none | none |

#### Execution Log

##### Work Performed

2026-12-31: the Adoption Boundaries of `WS-AD-0003` now name the owners of the ten requirements, and `REQ-0001` repeats them. This Spec cites `WS-AD-0003`. `scripts/lib/policy_paths.py` maps the five former paths and numbers. `DESIGN.md` and the guide of Stage 02 name the current documents, and the five documents are deleted.

2026-12-31, tests: Stage 02 holds no document now, and ten test files read a real decision or an empty map. They use a synthetic decision, `tests/template_contract/fixtures/document-contracts/decision.txt`, or another current document. The reachability test also covers `WS-ADR` numbers.

2026-12-31, finished packages: they keep their text and also their links. A first trial changed the links in 27 finished Specs, and `documents.py lifecycle` refused each one as changed after its Task. The link check reads a former path through the map, so no change is needed; the Documentation Protocol now says this. On GitHub such a link leads to a missing file, and the Git history shows the former text.

2026-12-31, not moved: the search command, its settings and output format, the Qdrant client and the steps of the index update, because the code is gone; the lists of functions, commands and interface features, because the code, `DESIGN.md` and `README.md` show them; the review and version history, because Git keeps it; the test and coverage figures, because `package.json` and `WS-AD-0002` state them.

2026-12-31, comparison before the deletion: the independent reader found one valid sentence that no current document had, that the token goes into the request header only. It is in `WS-AD-0003` now. The reader also asked for three corrections of the Spec, the Plan and this record; they are made. `REQ-0001` still names the developer console for messages, although the code does not use it. That wording is older than this change and stays for its owner.

2026-12-31, first hosted run of PR #85: three contract tests failed. Two counted the new sample decision of the tests as an ungoverned document; it is a text file now. One took its index row from the emptied Stage 02 and takes it from Stage 05 now. The selection of tests that ran before the commit did not hold these three.

2026-12-31, second comparison: approved, including the deletion. The reader found that the test fix weakens no check.

2026-12-31, hosted CI passed for `fe7633a`, with both contract test groups.

###### Removed Documents

The deleted text is at commit `714640795ab3d0f9310f7b702bdbcfe35ac473f4` of `main`. For each document, the text read back from that commit has the same Git blob as the deleted file. `git checkout 7146407 -- <path>` restores it.

| Former path | Blob | Current document |
| --- | --- | --- |
| `docs/02.architecture/01.descriptions/0001-vault-related-notes-architecture.md` | `52a15a189aa00133758874702f564e713458964e` | WS-AD-0003 |
| `docs/02.architecture/02.decisions/0029-plugin-build-and-delivery.md` | `696cd6b8b9a7705110fab4c3f7e695dc8f0c05f4` | WS-AD-0003 |
| `docs/02.architecture/02.decisions/0030-confirmed-index-update.md` | `dda51795aac6678ebe12351e9515d7d6b2064fd2` | WS-ADR-0001 |
| `docs/02.architecture/02.decisions/0031-wiki-search-source.md` | `82e01e2d55dd3abdfd8f4fad58d8441f62f030ea` | WS-ADR-0001 |
| `docs/02.architecture/02.decisions/0032-wiki-only-search.md` | `984a70f0cdb2e1eb2a1855bb3ad6e4145f7c78cc` | WS-ADR-0001 |

##### Blockers and Decisions

SPEC-0076-TSK-0002 is merged. The project owner approved the deletion of these five documents in the last of the three pull requests on 2026-12-31 and named no hold.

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
| EVD-0007 | AC-0002 | WU3 | review | Independent comparison of the five documents with the current documents before the deletion, two rounds: one lost sentence restored, 0 blocking left | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0008 | AC-0002 | WU3 | automated | Parallel contract test suite on PR #85 candidate `fe7633a` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52911952498 | true | none |
| EVD-0009 | AC-0002 | WU3 | automated | Serial contract test suite on PR #85 candidate `fe7633a` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52911952498 | true | none |
| EVD-0010 | AC-0002 | WU3 | review | Final independent review of `fe7633a` with the completion text of this Task: approved, 0 blocking | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

- EVD-0003 resolves EVD-0002. The sample of the tests changed its file name after EVD-0003; the hosted runs cover the final input.
- EVD-0007 resolves EVD-0001: the independent review compared the documents. The final independent review, EVD-0010, confirmed by reading that EVD-0003 resolves EVD-0002 and that EVD-0007 answers EVD-0001.
- EVD-0008 and EVD-0009 record the hosted runs. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0002 | accept | accepted | EVD-0003; EVD-0004; EVD-0005; EVD-0006; EVD-0007; EVD-0008; EVD-0009; EVD-0010 | EVD-0003 resolves EVD-0002 and EVD-0007 resolves EVD-0001 (final independent review EVD-0010); the project owner approved the deletion of the five documents (2026-12-31) | project owner | System Architect | none |

##### Remaining Conditions

No condition blocks completion.

#### Handoff

##### Promotion Receipt

The two documents are on `main` since SPEC-0076-TSK-0002; this Task adds the owners of the requirements.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPEC-0076-PLAN-0001-PRM-0001 | The structure, invariants, failure behavior and accepted risks of the plugin, and the owners of its requirements | `docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md` | Context (Adoption Boundaries), Structure, Runtime and Verification | c19abb341151f79a20a3001e5af8543e0e52d22e | yes | PASS | project owner | none |
| SPEC-0076-PLAN-0001-PRM-0002 | The Wiki is the only search source | `docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md` | Decision | 714640795ab3d0f9310f7b702bdbcfe35ac473f4 | yes | PASS | project owner | none |

##### Next Owner

System Architect, for the merge; nothing follows after it.
