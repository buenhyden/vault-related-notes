---
title: "Commit Message Draft Contract"
version: "2.1.0"
type: "governance/prompt"
status: "active"
owner: "Governance Architect"
updated: "2026-12-23"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Commit Message Draft Contract

## 내용 계약

### 본문과 규칙

#### Purpose

Turn a staged change into a drafted commit message, or a reviewed branch into a
drafted pull request, that states the change and how it was verified. The
drafting step gains no authority to commit, push or open a pull request, and
reads nothing beyond what the author staged or, for a pull request, committed on
the branch.

#### Scope

Applies when an agent, or a maintainer using the same fields by hand, drafts a
commit message from a staged change or a pull request title and body from the
branch's commits.

Does not apply to committing, pushing or opening the pull request. Drafting
gives no authority for them, and the commit message hook checks the format
however the draft was produced.

#### Inputs

| Field | Content |
| --- | --- |
| Staged diff | The staged change only, obtained with `git diff --cached`. Unstaged and untracked content is out of scope and is not read. |
| Staged paths | The staged path list, from `git diff --cached --name-status`. |
| Branch diff | For a pull request only: the target branch, and the committed change against it from `git log <target>..HEAD` and `git diff <target>...HEAD`. |
| Issue | The issue identifier, when one is known. |
| Owning Spec and Task | The Spec Package and Task the change belongs to, when one exists. |
| Verification | The checks already run for this change, with their exit codes. |
| Change intent | Why the change exists, in the author's words, where the diff alone does not show it. |

#### Output Contract

One draft, returned as text for the author to review. The drafting step runs
no Git command that writes.

- Subject or pull request title: follow the Conventional Commit schema in
  `.cz.toml`. Read it when drafting; this prompt defines no second grammar. No
  uppercase, count or trailing-period restriction applies.
- Commit body and footer: after a blank separator, explain why the change exists
  and how it was verified, naming the checks that were actually run. A check
  that was not run is either omitted or named as not run; it is never implied.
- Breaking change: `!` before the colon of the subject, or a footer-block
  `BREAKING CHANGE:` or `BREAKING-CHANGE:`, marks one. The marker in ordinary
  prose does not.
- Pull request body: complete every section of
  `.github/PULL_REQUEST_TEMPLATE.md` from the branch diff and the recorded
  evidence, and name each check that was not run.
- No claim the diff does not support: no acceptance the author did not record,
  no approval, and no verification result that was not observed.

#### References

[Git Workflow](../../docs/00.workspace/03.process/0003-git-workflow.md) owns the
one-commit-one-change rule and the pull request route. Commitizen checks the
grammar that `.cz.toml` owns.
This contract sets no commit attribution; the executor's runtime adds any trailer
it requires.

#### Failure Behavior

- STOP when nothing is staged for a commit draft, or the branch has no commit
  against its target; there is no change to describe.
- STOP when the staged diff spans more than one logical change, and propose the
  split rather than a message that covers both.
- Never read, transmit, or describe unstaged content, untracked files, or the
  working tree beyond what is staged or, for a pull request, committed.
- Never send a diff to an external service as part of drafting. Drafting is a
  local, explicit, opt-in step; no commit-time hook performs a model call, and
  none is added by this contract.
- Never run the commit, amend, push, open the pull request, or bypass the commit
  message check. Producing the
  draft ends this contract's responsibility.

#### Related Documents

- [Prompt Contracts Index](./README.md)
- [Git Workflow Governance](../../docs/00.workspace/03.process/0003-git-workflow.md)
- [Git Commit](../roles/git-commit.md)
- [Git Flow and PR Policy](../skills/git-flow-pr-policy/SKILL.md)
- [Approval Boundaries](../../docs/00.workspace/04.quality/0001-approval-boundaries.md)
