---
title: "Template Feedback of This Project"
version: "0.2.0"
type: "governance/skill-reference"
status: "in-review"
owner: "Ops Manager"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Template Feedback of This Project

## 내용 계약

### 본문과 규칙

#### Purpose

Step 1 of [Template Feedback](../SKILL.md) sends the reader here for what is special about
this repository; the Skill itself is the same everywhere.

#### Reference

| Question | Answer |
| --- | --- |
| Relation to the template | Made from it on 2026-12-09 by copying its files, not with GitHub's template button. The copy kept no record of the template's edition or commit, so compare with the newest release and do not guess the older one |
| Where to look | The files that `feedback` lists. The list starts after the bootstrap commit `1b55636`; for the first report also read the corrections made before it: `13375e4`, `ac71aa4` and `4fae722`. It also leaves out files that were added later; read those with `git log --diff-filter=A --name-only <commit_id of the record>..HEAD -- .agents .claude .codex .github scripts docs/00.workspace docs/99.templates` |
| Where the evidence lies | The Execution Log and the review rows of the Tasks in `docs/03.specs/`, the pull requests and the runs of the hosted checks |
| What this project meets first | Windows: Git Bash and PowerShell hooks, path spellings, line ends, a missing `python3`, files that another process holds open. Also a small public plugin repository without a `dev` branch, and validators that expect the template's own documents |
| What to leave out | The plugin (`src/`, `styles.css`, `DESIGN.md`), the Wiki connection, the choice of Oxlint, Oxfmt, Ruff and ty, and the Korean and English wording of this project |
| Public or private | This repository is public and the template is private. Do not copy the text of the template's issues to here. No issue may hold the Wiki address, a token, a computer or folder name of the user, or the name or text of a note |
| The template's name | The record leaves it out by the user's choice (`on --unnamed`). Ask the user which repository it is when a report is due |
| Delivery of the note and the test | A pull request, as for every change; the merge needs the user's approval. The test: `python3 -B .agents/skills/template-feedback/scripts/test_template_feedback.py`. CI runs it; no commit or push hook does |

#### Related Documents

- [Template Feedback](../SKILL.md)
- [Data Handling](../../../../docs/00.workspace/04.quality/0002-data-handling.md)
- [Approval Boundaries](../../../../docs/00.workspace/04.quality/0001-approval-boundaries.md)
- [Workspace Maintenance](../../../../docs/00.workspace/06.maintenance/0001-workspace-maintenance.md)
