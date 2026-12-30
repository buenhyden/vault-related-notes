---
title: "Theme Contrast and 0.9.0"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0067"
initial_authorization: "SPEC-0067-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Theme Contrast and 0.9.0

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Keep every text and graphic of the panel and the search readable in the default and Minimal themes, light and dark, while the theme's own colours stay the base.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0001 (the related notes panel), REQ-0001-FR-0002 (semantic search) and REQ-0001-FR-0005 (release). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) keeps host variables first and adds no design dependency.

##### Consumers

Vault users, above all those with low vision or a high-contrast setting.

#### Scope

##### In Scope

- `styles.css`, the edge attributes in `src/main.ts`, `core.edgeStyle`, `DESIGN.md` and their tests.
- Version `0.9.0` in the manifest, the package files, `README.md`, `CHANGELOG.md` and the architecture descriptions.

##### Out of Scope

- New panel or search functions, and a new dependency.
- Themes other than the default and Minimal, and user CSS snippets.

#### Behavior Contract

##### Inputs and Outputs

- Text reaches 4.5:1, and nodes, edges, input borders and focus rings reach 3:1, against the background they stand on.
- A theme variable stays the base of each colour; `color-mix` adds the theme's text colour. Without `color-mix` the plain theme variable applies.
- `prefers-contrast: more` raises the share of the text colour and draws dividers in the muted text colour, also when the theme sets every variable.
- Edges are opaque. The width of a spoke and of a peer line grows with the similarity.
- Buttons, selects and legend chips are at least 24px high.

##### Failure Behavior

A theme whose text colour itself lacks contrast stays below the floor; the plugin does not replace theme colours with fixed ones.

###### Frontend Design Contract

- **Design System**: [DESIGN.md](../../../DESIGN.md) — version: `1.1.0`
- **Design System Status**: Complete
- **Token Groups Used**: `colors`, `components` (graph and control colours)
- **New Reusable Components**: None
- **Token Deviations**: None

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0067-CHK-0001 | The colour mixes keep the floor in both themes and modes | `styles.css`, `src/**`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0067-VER-0001 |
| SPEC-0067-CHK-0002 | High contrast, target size and the version stay consistent | `styles.css`, `manifest.json`, `package.json`, `CHANGELOG.md` | local process and hosted runner | every change in this package | SPEC-0067-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The contrast test passes for the default and Minimal themes, light and dark, and the rendered measurement shows no value below the floor in them | REQ-0001-FR-0001 |
| AC-0002 | The high-contrast setting changes the rendered colours in those themes, no button is lower than 24px, and `npm run check` passes at version `0.9.0` | REQ-0001-FR-0005 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0067-VER-0001 | AC-0001 | Contrast unit test and headless rendering of both themes | behavior-test | The Task's Results |
| SPEC-0067-VER-0002 | AC-0002 | Headless rendering and the plugin check run | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0001 | ADR-0029 | AC-0001 | SPEC-0067-VER-0001 |
| REQ-0001-FR-0005 | ADR-0029 | AC-0002 | SPEC-0067-VER-0002 |
