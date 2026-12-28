---
title: "Python 3.14 and Current Tools"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-28"
layer: "specs"
artifact_id: "SPEC-0060-PLAN-0001"
parent_ids: ["SPEC-0060"]
initial_authorization: "SPEC-0060-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Python 3.14 and Current Tools

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

One change moves the runtimes, the pins and the code together, because PyYAML 6.0.1 has no wheel for Python 3.14. Rejected: Python 3.15, because the project owner chose 3.14; `.nvmrc` and `mise.toml`, because they repeat the same values; and a `pyproject.toml`, because no Python package is built here.

###### Scope

`.python-version`, `.node-version`, `.ruff.toml`, `.pre-commit-config.yaml`, `.github/**`, `package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs`, `README.md`, `scripts/README.md`, the Python files, `scripts/setup/validation-env.in` and its lock, Provider Support, and `docs/**`: Environment Readiness, the guide, the Registry and this package.

##### Constraints

Environment Readiness changes its version numbers, names the Python version and states the sandbox's added Python tree. The plugin source does not change.

###### Risks and Mitigations

- A guard hook that cannot parse lets the call through. The project owner chose Python 3.14 for the guards too. The guide and Provider Support name the condition, and the Windows and hosted `python3` are 3.14. Owner Governance Architect.
- A workflow that checks out the base branch cannot read a file that this change adds. Those two workflows state the number. Owner Governance Architect.
- The sandbox shows two more host directories. They are the read-only `bin` and `lib` of the Python that the toolset was built from, and a tree that holds the home is refused. Owner Governance Architect.
- ES2025 lets later source use functions that an old Obsidian lacks, while `minAppVersion` stays 1.5.0. No source uses them now. Owner Frontend Engineer.

###### Escalation

Stop and ask the project owner when a check must be dropped or when `main.js` changes.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Python 3.14, current tools and ES2025 | none | Governance Architect | The files in Scope | AC-0001; AC-0002 | SPEC-0060-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0060-TSK-0001](01.tasks/tsk-0001-move-to-python-314.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The issued Spec number stays used. The local environment then needs a rebuild from the earlier lock on Python 3.12.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0060-PLAN-0001-CHK-0001 | The change works and loses nothing | The suite, the validators and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs both parts of the contract suite on Python 3.14 in Linux, `npm run check` with the coverage check, the workflow and security linters, the document validators, a comparison of the schema check and `main.js` before and after, and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the changed workflows.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. Environment Readiness and the QA guide name the versions.

##### Consumer Updates

Environment Readiness, the QA guide, `scripts/README.md` and `docs/99.templates/README.md` name the new versions.
