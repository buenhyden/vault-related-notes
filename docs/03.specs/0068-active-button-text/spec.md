---
title: "Active Button Text and 0.9.1"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0068"
initial_authorization: "SPEC-0068-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Active Button Text and 0.9.1

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Keep the text on every accent fill readable when a CSS snippet makes the theme's background translucent.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002 (the related notes panel and semantic search) and REQ-0001-FR-0005 (release). [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) keeps the plugin without a design dependency. [DESIGN.md](../../../DESIGN.md) keeps host variables first: the fill stays a host colour, and only the text on it is a fixed plugin colour.

##### Consumers

Vault users with a wallpaper or another snippet that changes the background variables.

#### Scope

##### In Scope

- `--vrn-on-strong` in `styles.css`, its unit test and the sentence in `DESIGN.md`.
- Version `0.9.1` in the manifest, the package files, `README.md`, `CHANGELOG.md` and the architecture descriptions.

##### Out of Scope

- Contrast of text that stands directly on a wallpaper image, and of the inspector text and the muted badge with a dark translucent background in light mode.
- Any other style, function or dependency.

#### Behavior Contract

##### Inputs and Outputs

- Text on active buttons, the inline action and the `링크됨` badge uses the plugin's opaque surface colour of the current mode, on the unchanged accent fill.
- No text colour in `styles.css` comes from a host background variable.

##### Failure Behavior

Without `color-mix` the text keeps the theme's `--text-on-accent`, as before.

###### Frontend Design Contract

- **Design System**: [DESIGN.md](../../../DESIGN.md) — version: `1.1.1`
- **Design System Status**: Complete
- **Token Groups Used**: `colors`, `components` (graph and control colours)
- **New Reusable Components**: None
- **Token Deviations**: None

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0068-CHK-0001 | Text on an accent fill does not depend on the host background | `styles.css`, `tests/application/**` | local process and hosted runner | every change in this package | SPEC-0068-VER-0001 |
| SPEC-0068-CHK-0002 | The version is consistent and the plugin checks pass | `manifest.json`, `package.json`, `CHANGELOG.md` | local process and hosted runner | every change in this package | SPEC-0068-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | With a translucent `--background-primary`, text on every accent fill measures 4.5:1 or more in the default and Minimal themes, light and dark; the unit test fails before the change and passes after it | REQ-0001-FR-0002 |
| AC-0002 | `npm run check` passes at version `0.9.1` | REQ-0001-FR-0005 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0068-VER-0001 | AC-0001 | Unit test and headless rendering with the snippet's values | behavior-test | The Task's Results |
| SPEC-0068-VER-0002 | AC-0002 | The plugin check run | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0068-VER-0001 |
| REQ-0001-FR-0005 | ADR-0029 | AC-0002 | SPEC-0068-VER-0002 |
