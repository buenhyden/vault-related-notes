---
title: "Search CLI Exclusion Sync and Governed Diagrams"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0066"
initial_authorization: "SPEC-0066-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Search CLI Exclusion Sync and Governed Diagrams

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Exclude the personal bundle exactly as the vault's search CLI does, and show the plugin's lifecycle, data flow and delivery flow as diagrams whose source and image stay together.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002 (related notes, search and exclusion parity) and REQ-0001-FR-0003 (governed documents). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) governs the search CLI boundary.

##### Consumers

Vault users whose personal reviews must stay out of the panel and the search, and the maintainers and agents who read the workspace architecture.

#### Scope

##### In Scope

- `core.excluded`, `core.checkSearch`, the hint in the exclusion setting (`src/main.ts`), their tests and `tests/application/fixtures/exclusion-contract.json`.
- The pinned search CLI baseline in `README.md` and `AD-0001`.
- The delivery diagram in `WS-AD-0002`, the lifecycle and data pipeline diagrams in `AD-0001`, the diagram rule in the Documentation Protocol, its pointer in `CONTRIBUTING.md`, the contract and folder checks that accept the block and its `assets/` folder, and the diagram check in `documents.py cross-links`.

##### Out of Scope

- Changes to blog-data, to the CLI's `query` and `index` arguments, JSON form or exit codes, and to the stored index.
- Changes to `styles.css` or `DESIGN.md`.

#### Behavior Contract

##### Inputs and Outputs

- `core.excluded(file, patterns)` returns true for every path with a folder or last segment `R-Personal-Briefing`, in any letter case and under any parent, whatever `patterns` holds. Other results do not change.
- `core.checkSearch` samples the first stored note that is not in the personal bundle, from one page of 64 points.
- A governed document may hold a `DIAGRAM:START` block with `id`, `type`, a Mermaid source, the image `assets/<id>.svg` and `DIAGRAM:END`. Any other HTML comment is still reported.

##### Failure Behavior

- An open note in the personal bundle sends no Qdrant request and shows the message for a note without an index.
- When the sampled page holds only personal-bundle chunks, the check reports an empty index.
- A malformed diagram block is reported as `DOC_AUTHORING_COMMENT`; a missing, unused or repeated SVG, or one whose labels no longer cover its source, fails `documents.py cross-links` and the contract test.

###### Frontend Design Contract

- **Design System**: [DESIGN.md](../../../DESIGN.md) — version: `1.0.0`
- **Design System Status**: Complete
- **Token Groups Used**: `colors` (the diagrams' paper, ink, muted, accent and info colors)
- **New Reusable Components**: None
- **Token Deviations**: None

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0066-CHK-0001 | The plugin excludes what the pinned CLI excludes, with and without patterns | `src/core.ts`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0066-VER-0001 |
| SPEC-0066-CHK-0002 | Each diagram has one source and its SVG, and other comments stay refused | `docs/**`, `scripts/lib/diagram_blocks.py`, `scripts/lib/document_validation.py`, `scripts/validation/docs_topology.py`, `scripts/validation/documents.py` | local process and hosted runner | every change in this package | SPEC-0066-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The personal-bundle test fails before the change and passes after it, the 100 existing table results stay equal, and `npm run check` passes | REQ-0001-FR-0002 |
| AC-0002 | The document contract check passes with the three diagrams, and the diagram tests pass | REQ-0001-FR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0066-VER-0001 | AC-0001 | Plugin check run and fixture comparison with the CLI source | behavior-test | The Task's Results |
| SPEC-0066-VER-0002 | AC-0002 | Document contract run and diagram tests | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0066-VER-0001 |
| REQ-0001-FR-0003 | AD-0001 | AC-0002 | SPEC-0066-VER-0002 |
