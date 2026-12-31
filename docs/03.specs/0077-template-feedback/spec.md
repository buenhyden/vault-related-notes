---
title: "Template Feedback"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0077"
initial_authorization: "SPEC-0077-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Template Feedback

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Once a week, while the user has it switched on, an AI agent in this repository finds what had to be corrected in the files of the template and registers it as issues of the template's repository.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003 (operations). The plugin does not change.

##### Consumers

The Claude and Codex agents, the project owner, and the maintainers of the template.

#### Scope

##### In Scope

- The Skill `template-feedback` with its own `scripts/`, `references/`, `assets/` and `examples/`; the common files are the same in every project of the template.
- `references/project.md` with what is special about this repository.
- One line at the session start of Claude and Codex when a week has passed without a report.
- The record of the user's choice in `.agents/config/template-feedback.json`, without the name of the template.
- A step in the hosted contract tests that runs the tests of the Skill.

##### Out of Scope

- The judgement and the correction of the issues, which belong to the template.
- The first report itself, which follows the merge.
- The plugin, which does not change.

#### Behavior Contract

##### Inputs and Outputs

- `notice` prints at most one line and writes nothing. `status` lists the commits that changed files of the template since the last report. `on`, `off` and `record` write the record file.
- No command sends anything. The agent registers issues with a right that the template's owner gave, as the Skill says.
- Only the user switches the reports on or off.

##### Failure Behavior

The session starts without the line when Python, Git or the script cannot run. A cut-off history or an unreadable template stops the report, and the day of the last report does not move.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0077-CHK-0001 | The script tells, lists, switches and records as described | The tests of the Skill | local process and hosted runner | every change in this package | SPEC-0077-VER-0001 |
| SPEC-0077-CHK-0002 | Both session starts call the script, and a file of the Skill that nothing links is found | The hook files and the Skill folder | local process and hosted runner | every change in this package | SPEC-0077-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | While the reports are on and seven days have passed, a session start of Claude or Codex shows one line; when they are off it shows none, and without a decision it asks for one; a report moves the day and switching does not | REQ-0001-NFR-0003 |
| AC-0002 | The Skill can be found in the catalog and by both providers, its tests run on every pull request, and the checks refuse a changed hook or an unlinked example | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0077-VER-0001 | AC-0001 | The tests of the Skill on Windows and Linux | behavior-test | The Task's Results |
| SPEC-0077-VER-0002 | AC-0002 | The runtime checks before and after, a planted file, and the hosted step | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | WS-AD-0003 | AC-0001 | SPEC-0077-VER-0001 |
| REQ-0001-NFR-0003 | WS-AD-0003 | AC-0002 | SPEC-0077-VER-0002 |
