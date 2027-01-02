---
name: "template-feedback"
description: "Register what this repository had to improve in the files of its template as issues of the template's repository, once a week and only while the user has it switched on. Use this Skill when the session start says that a week passed without a report, when the user asks to report, send or collect improvements for the template, or when they want these reports on, off or explained."
metadata:
  title: "Template Feedback"
  version: "2.0.0"
  type: "governance/skill"
  status: "active"
  owner: "Infra DevOps"
  updated: "2027-01-02"
---

# Template Feedback

## Trigger

### When to Use

Use this skill weekly (while enabled) to find improvements made to inherited template surfaces, compare them against the latest `Project-Template` release, and file one concise issue per root cause. Also use it when the user asks to switch reports on/off or inspect status.

This skill is 100% self-contained in Node 26 ESM: it uses ONLY its internal `scripts/`, `references/`, `assets/`, and `examples/` folders and never imports repository-root scripts or tests.

### When Not to Use

- The template's own repository does not report to itself.
- Triaging incoming template issues belongs to the template hub, not this skill.
- Defects in this repository's Obsidian plugin product code (`src/`) stay local.

## Procedure

### Steps

`feedback` below means `node .agents/skills/template-feedback/scripts/template-feedback.mjs`. It never sends network traffic on its own.

1. Read [this project](./references/project.md) and run `feedback status`.
2. Only the user toggles reporting: `feedback on --repository <owner/name>`, `feedback on --unnamed`, or `feedback off`.
3. Work on a feature branch from the latest `main`, run `feedback status`, and filter out repo-local changes.
4. Compare remaining improvements against the latest template release and open/closed template issues.
5. Draft one issue per cause using [the issue form](./assets/issue.md) and [example](./examples/issue.md), verifying zero secrets, personal paths, or internal addresses before calling `gh issue create`.
6. Run `feedback record` after filing (or confirming zero candidates), commit `.agents/config/template-feedback.json`, and report issue numbers to the user.

### Verification

- Run `node --test .agents/skills/template-feedback/scripts/template-feedback.test.mjs`.
- Confirm `feedback notice` outputs nothing on the day `feedback record` completes.
