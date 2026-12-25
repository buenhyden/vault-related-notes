---
title: "Tested Plugin Views"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0057"
initial_authorization: "SPEC-0057-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Tested Plugin Views

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The tests run the panel, the graph, the search window and the commands of the built plugin, and three defects found on the way are fixed.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-FR-0002, the related-notes panel, the search modal and copying links. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Users of the plugin, and the `test-coverage` job of a pull request.

#### Scope

##### In Scope

- The tests in `tests/application/` that load `main.js`, and the floor of `main.js` in `package.json`.
- Three defects in `src/main.ts`: the click on a graph node, a cancelled press, and a refused clipboard.

##### Out of Scope

- A real browser or a real Obsidian. The fake DOM shows no layout.
- A new dependency, a new release and `src/core.ts`.

#### Behavior Contract

##### Inputs and Outputs

- A primary click or the Enter key on a graph node opens its note. A right or middle click does nothing.
- A press that the system cancels ends without opening the note, and the next click works.
- Copying related links shows the number of links on success.
- All other behavior of the plugin stays as it is.

##### Failure Behavior

A refused clipboard shows a notice with the reason. The coverage check fails when line coverage of `main.js` is below 90%.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0057-CHK-0001 | The views are tested and the floor holds | The plugin tests | local process and hosted runner | every plugin change | SPEC-0057-VER-0001 |
| SPEC-0057-CHK-0002 | The three defects are fixed and nothing else changes | The diff against `main` | independent reader | before acceptance | SPEC-0057-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | `npm run check` passes, line coverage of `main.js` is at least the floor of 90%, and the tests check results, not only execution | REQ-0001-FR-0002 |
| AC-0002 | A test for each of the three defects fails on the earlier `src/main.ts` and passes now, and an independent review finds no other change of behavior | REQ-0001-FR-0002 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0057-VER-0001 | AC-0001 | The test and coverage runs | integration-test | The Task's Results |
| SPEC-0057-VER-0002 | AC-0002 | The failing runs and a read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-FR-0002 | ADR-0029 | AC-0001 | SPEC-0057-VER-0001 |
| REQ-0001-FR-0002 | ADR-0029 | AC-0002 | SPEC-0057-VER-0002 |
