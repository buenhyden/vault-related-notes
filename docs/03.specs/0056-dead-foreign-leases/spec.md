---
title: "Dead Leases of Lost Workspaces"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0056"
initial_authorization: "SPEC-0056-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Dead Leases of Lost Workspaces

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

A run that dies and leaves nothing on the host no longer holds the execution capacity for ever, also when its workspace is gone.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

`scripts/setup/validation-env.py`, `scripts/harness/parallel-dispatch.py` and the serial part of the contract suite.

#### Scope

##### In Scope

- The admission step of `scripts/lib/execution_resources.py`.
- Its tests, and the recovery rule in Environment Readiness.

##### Out of Scope

- The pool limit, the budgets, the timeouts and the systemd limits.
- A lease whose owned path still exists after its workspace is gone. Its files need a decision of their own.
- `recover()`, `cleanup --apply` and the dispatcher's own cleanup, which stay limited to their workspace.

#### Behavior Contract

##### Inputs and Outputs

- A new admission recovers the stopped leases of its own workspace, as before.
- It also drops the record of another workspace when all of these hold: the creator and the child have ended, no process carries the token, the systemd scope is gone or inactive, and then no owned path exists. The outcome file of the record goes with it.
- The check only observes. It sends no signal, stops no scope and removes no file of another workspace.

##### Failure Behavior

A live process, an existing or unreadable path, a link without a target, a scope that is live or cannot be read, and an incomplete record each keep the lease. A full pool refuses the admission as before.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0056-CHK-0001 | A lease with nothing left is dropped, and any remainder keeps it | The contract suite | local process and hosted runner | every change of the module | SPEC-0056-VER-0001 |
| SPEC-0056-CHK-0002 | The change cannot release capacity that is in use | The diff against `main` | independent reader | before acceptance | SPEC-0056-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The new test of a dropped lease fails on the earlier code and passes now, a test covers each condition that keeps a lease, and the whole contract suite passes | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds no way to drop a lease whose work still runs or whose files remain, and no signal to another workspace | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0056-VER-0001 | AC-0001 | The test runs | contract-test | The Task's Results |
| SPEC-0056-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0056-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0056-VER-0002 |
