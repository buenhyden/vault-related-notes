---
title: "Vault Related Notes Workspace Glossary"
version: "2.0.4"
type: "governance/workspace-glossary"
status: "active"
owner: "Governance Architect"
updated: "2026-12-23"
artifact_id: "WS-PRJ-0002"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Vault Related Notes Workspace Glossary

## 내용 계약

### 본문과 규칙

#### Purpose

Record this derived workspace's identity bindings. The [Repository Vocabulary](../../../.agents/knowledge/glossary.md) owns common meaning; these local bindings do not redefine it.

#### Scope

Applies to Vault Related Notes and its [identity manifest](../../../.project-template.json). Bootstrap binds the reviewed project name and derived workspace mode; product requirements and application-stack decisions remain with their owners.

#### Local Extensions

| Term ID | Term | Korean | Definition | Not to Confuse | Policy Owner | Contract Version |
| --- | --- | --- | --- | --- | --- | --- |
| LOCAL-WORKSPACE-NAME | Workspace identity name | 작업환경 식별 이름 | Scope: this derived workspace. The identity manifest binds project_name to Vault Related Notes. | A common product definition; a branch name | [Project Initialization Intake](../03.process/0005-project-initialization-intake.md) | None |
| LOCAL-ACTIVE-MODE | Active workspace binding mode | 현재 작업환경 바인딩 모드 | Scope: this workspace's identity manifest. `workspace_mode=derived` records personalization after bootstrap and intake. | Derived project (LOCAL-DERIVED-PROJECT); an adopted application stack | [Project Initialization Intake](../03.process/0005-project-initialization-intake.md) | None |

#### Maintenance

Governance Architect owns these local bindings. Update them through their policy owner and the [Versioning policy](../03.process/0009-versioning.md). Local rows use None for Contract Version; change common definitions at the Repository Vocabulary.

#### References

- [Repository Vocabulary](../../../.agents/knowledge/glossary.md)
- [Project Initialization Intake](../03.process/0005-project-initialization-intake.md)
- [Workspace Project Map](README.md)
