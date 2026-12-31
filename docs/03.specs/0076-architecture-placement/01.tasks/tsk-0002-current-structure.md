---
title: "Current Plugin Structure"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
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

##### Resolution Links

- EVD-0003 resolves EVD-0002.
- EVD-0001 stands for the independent comparison; its result gets a new row when it is finished.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0002 | undecided | pending | none | Await independent review and hosted CI | none | System Architect | none |

##### Remaining Conditions

Independent review and hosted CI are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing; SPEC-0076-TSK-0003 owns the promotion.

##### Next Owner

System Architect, for the review and hosted CI.
