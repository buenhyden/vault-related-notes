---
title: "Search CLI Exclusion Sync and Governed Diagrams"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0066-TSK-0001"
parent_ids: ["SPEC-0066-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Search CLI Exclusion Sync and Governed Diagrams

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

Frontend Engineer owns the plugin change, System Architect the diagrams, Platform Engineer the contract check and Governance Architect the protocol rule; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0066 | draft->approved | Project owner, 2026-12-30 (translated from Korean): update the exclusion baseline to blog-data c9b2decaec and add the test and implementation that exclude the personal bundle with no pattern; add diagrams with a Mermaid comment source and exported SVG to fitting docs/00.workspace documents, and register the upkeep rule in the governance and contribution guidance | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0066-exclusion-sync-and-diagrams/01.tasks/tsk-0001-exclusion-sync-and-diagrams.md |
| SPEC-0066-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): update the exclusion baseline to blog-data c9b2decaec and add the test and implementation that exclude the personal bundle with no pattern; add diagrams with a Mermaid comment source and exported SVG to fitting docs/00.workspace documents, and register the upkeep rule in the governance and contribution guidance | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0066-exclusion-sync-and-diagrams/01.tasks/tsk-0001-exclusion-sync-and-diagrams.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `5b2f248` (release `0.8.0`). The change is delivered on the branch `feat/exclusion-sync-and-diagrams`. One revert commit undoes it.

2026-12-30, exclusion rule: confirmed that blog-data commit `c9b2decaec30d1f65145c17fb87a8a0c1d99aaab` holds the CLI blob `d0cbbc14c42443ed18be4a6fb43e5907edc3b2eb`, ran its `isExcluded` over the existing table (100 results, 0 differences) and generated the expected values for nine paths without patterns. The new test failed, then passed after the change. `core.checkSearch` was changed as well, because a leftover personal-bundle chunk as its sample would have reported a healthy index as an old format.

2026-12-30, diagrams: added three blocks and exported their SVGs with the `diagram-design` Skill, whose two checks reported no finding. The document contract refused every HTML comment, so it now accepts the exact block form only.

2026-12-30, placement: the project owner instructed that each stage keeps what it uses. The delivery diagram stays in `WS-AD-0002`; the lifecycle and data pipeline diagrams moved to `AD-0001` in `docs/02.architecture/`. The folder check refused `assets/`, so it now accepts one that sits beside registered documents and holds only SVG files.

2026-12-30, review: an independent read-only review of the change before the diagram check returned "approve with fixes" with no blocking finding. All five findings were fixed: the hint of the exclusion setting, one SVG label, repeated diagram ids, fenced examples in the test, and missing evidence rows here.

2026-12-30, diagram check: the project owner asked for a diagram check. `documents.py cross-links` now also compares each Mermaid source with its SVG. A second independent read-only review of this part requested changes: two blocking findings (an indented source skipped the flowchart comparison, and the rule claimed more than the check does for a sequence diagram) and seven others. All nine were fixed.

2026-12-30, delivery authority: the project owner approved the work branch, commits, pull request, merge after review and CI, and removal of the merged branch.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | New personal-bundle test before the implementation | Node 26.15.1, Windows 11 | `node --test --test-name-pattern="personal bundle" tests/application/core.unit.test.mjs` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Lint, typecheck and 105 tests (`src/core.ts` 100.00%, `main.js` 98.30%) | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0002 | WU1 | automated | Diagram block, diagram check, folder, scope and link confinement tests (31) | Python venv, Windows 11 | `python3 -m unittest tests.template_contract.documents.test_diagram_blocks tests.template_contract.documents.test_docs_topology_nested tests.template_contract.documents.test_document_scope tests.template_contract.documents.test_cross_link_source_confinement` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | Document contracts with the three diagrams and this package | Python venv, Windows 11 | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | automated | Document readiness before the folder check accepted `assets/` | Python venv, Windows 11 | `python3 scripts/validation/readiness.py doc-readiness --base main` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU1 | automated | Document readiness after it | Python venv, Windows 11 | `python3 scripts/validation/readiness.py doc-readiness --base main` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0005 |
| EVD-0007 | AC-0002 | WU1 | automated | Links and diagrams | Python venv, Windows 11 | `python3 scripts/validation/documents.py cross-links` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0002 | WU1 | automated | Lifecycle corpus | Python venv, Windows 11 | `python3 scripts/validation/documents.py lifecycle` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0001 | WU1 | review | Whole change before the diagram check: approve with fixes, 0 blocking | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0002 | WU1 | review | Diagram check: 2 blocking findings | independent read-only code-reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0002 | WU1 | review | Follow-up review of the diagram check: approve, all nine findings closed | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0010 |

##### Resolution Links

- `EVD-0002` resolves `EVD-0001`: the same test passes after the change.
- `EVD-0006` resolves `EVD-0005`: the folder check accepts the SVG folders and refuses other files in them.
- `EVD-0011` resolves `EVD-0010`: the same reviewer confirmed the fixes.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await independent review and hosted CI | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await independent review and hosted CI | none | Frontend Engineer | none |

##### Remaining Conditions

Hosted CI is pending. The full `tests/template_contract` suite was not run: it is judged on Linux, and only the modules in `EVD-0003` ran here. `test_document_contracts` has the same 12 failures on Windows at `5b2f248` and after this change.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for hosted CI, merge and branch cleanup.
