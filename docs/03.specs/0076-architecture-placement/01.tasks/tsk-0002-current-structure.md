---
title: "Current Plugin Structure"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "System Architect"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0076-TSK-0002"
parent_ids: ["SPEC-0076-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Current Plugin Structure

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement part of AC-0002 through the Plan's Work Unit (`WU2`).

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
| WS-AD-0003 | draft->in-review->active | Project owner, 2026-12-31 (translated from Korean): approval of the three pull requests that move the architecture, and of the deletion of the five original documents | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0076-architecture-placement/01.tasks/tsk-0002-current-structure.md |
| WS-ADR-0001 | draft->in-review->active | Project owner, 2026-12-31 (translated from Korean): approval of the three pull requests that move the architecture, and of the deletion of the five original documents | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0076-architecture-placement/01.tasks/tsk-0002-current-structure.md |

#### Execution Log

##### Work Performed

2026-12-31, new documents: `WS-AD-0003` describes the plugin as it is, and `WS-ADR-0001` records the Wiki as the only source. Both are written anew from `AD-0001` and `ADR-0029` to `ADR-0032`, with every statement compared with `src/core.ts`, `src/wiki.ts`, `src/main.ts`, `esbuild.config.mjs` and `plugin-release.yml`. One statement of the originals does not match the code: `ADR-0031` leaves out that opening the panel starts a lookup. These points were not in the originals and come from the code: a search shows 15 notes and takes 200 characters, the lowest similarity does not apply to a search, and a lookup or search always asks the API for 50 results.

2026-12-31, originals: each of the five says at its start which document is the current one. The owner table of `AD-0001` stays in force until SPEC-0076-TSK-0003.

2026-12-31, diagrams: the three SVG files are in `docs/00.workspace/02.architecture/03.diagrams/`, and each block is in the Runtime section, since all three show a flow. The drawings did not change; each SVG got the digest of its source. The link check now covers the folder, the section, the index and the digest.

2026-12-31, first comparison: an independent reader asked for changes. One lost reason (the lowest similarity of the Wiki is not the earlier one), the incomplete list of what starts a lookup, wrong test names as evidence, two wrong sentences in the policy, a rewritten evidence row and 20 smaller findings are corrected.

2026-12-31, second comparison: one required correction, the reason why the connection check does not wake the embedding model, is applied in the reader's words, on which the approval depended. After it, two link forms changed because `doc-readiness` refused them: the architecture README names the documents of its diagrams by number, and the description links the requirements folder instead of the file. The reader did not see these two then; the final review, EVD-0009, checked them.

2026-12-31, hosted CI passed for `80068d0`, with both contract test groups.

##### Blockers and Decisions

SPEC-0076-TSK-0001 was merged first, in pull request 83.

2026-12-31, scope: the project owner approved the change of the documentation policy and of the diagram check, and the move of the three diagrams to one folder, in this work unit. The diagrams move once this way. The Plan names the added paths. The Registry gets one line, the README of the new `02.decisions/` folder, under the approval of the change of the registry.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU2 | review | The five documents, the new documents and the code; not started | independent reader | not run | n/a | NOT_RUN | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU2 | automated | RED: the new diagram tests on the check of `8cc5919`, with an empty digest function added so that the test file loads | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_diagram_blocks` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0002 | WU2 | automated | GREEN: the same tests on this change | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_diagram_blocks` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0002 |
| EVD-0004 | AC-0002 | WU2 | automated | The repository's own diagrams, and every link | Python 3.14, Windows 11 | `python scripts/validation/documents.py cross-links` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU2 | automated | Every governed document | Python 3.14, Windows 11 | `python scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU2 | review | Independent comparison of the five documents, the new documents and the code, two rounds: 0 blocking left | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0007 | AC-0002 | WU2 | automated | Parallel contract test suite on PR #84 candidate `80068d0` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52905914751 | true | none |
| EVD-0008 | AC-0002 | WU2 | automated | Serial contract test suite on PR #84 candidate `80068d0` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52905914751 | true | none |
| EVD-0009 | AC-0002 | WU2 | review | Final independent review of `80068d0` with the completion text of this Task: approved, 0 blocking | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

- EVD-0003 resolves EVD-0002.
- EVD-0006 resolves EVD-0001: the independent review compared the documents. The final independent review, EVD-0009, confirmed by reading that EVD-0003 resolves EVD-0002 and that EVD-0006 answers EVD-0001.
- EVD-0007 and EVD-0008 record the hosted runs. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0002 | accept | accepted | EVD-0003; EVD-0004; EVD-0005; EVD-0006; EVD-0007; EVD-0008; EVD-0009 | The part of WU2 only: EVD-0003 resolves EVD-0002 and EVD-0006 resolves EVD-0001 (final independent review EVD-0009); SPEC-0076-TSK-0003 decides on the deletion; accepted under the project owner's instruction (2026-12-31) | project owner | System Architect | none |

##### Remaining Conditions

No condition blocks completion. SPEC-0076-TSK-0003 moves the owner table and deletes the five documents.

#### Handoff

##### Promotion Receipt

This Task promotes nothing; SPEC-0076-TSK-0003 owns the promotion.

##### Next Owner

System Architect, for the merge and SPEC-0076-TSK-0003.
