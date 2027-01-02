---
title: "Agent Glossary"
version: "2.0.0"
type: "governance/knowledge"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
---
# Agent Glossary

- **2B-R1 Layout Guard**: Strict 3-dir (`.agents/`, `.claude/`, `.codex/`) and 2-file (`AGENTS.md`, `CLAUDE.md`) invariant enforced with exit code `2`.
- **Guarded Autonomous Merge**: Autonomous PR merge permitted ONLY when all 4 gates pass (`verify:fast` PASS + independent evaluator `VERDICT: PASS` + CI PASS + 0 conflicts) without `--admin`.
- **3-Folder Runtime**: `.workspace-tmp/` (deleted incl. folder on Stop), `.workspace-memory/` (shared durable store), `.workspace-sessions/` (briefs, locks, OTel traces).
- **Wiki-Contract**: Mandatory `1.x` response header validating the read-only Wiki API response format.
- **R1 Security Bypass**: `high`/`critical` advisories (`CVSS >= 7.0`) bypass routine 7-14 day cooldown immediately with manual review (`security_automerge: false`).
