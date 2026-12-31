---
title: "Workspace Control Plane"
version: "1.1.5"
type: "governance/workspace-architecture"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
artifact_id: "WS-AD-0001"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Workspace Control Plane

## 내용 계약

### 본문과 규칙

#### Context

##### Subject

This view models the governance, validation, provider-adapter, and shared-memory
control plane of the `Vault Related Notes` derived workspace (`workspace_mode: "derived"`
in `.project-template.json`, `main`-only delivery branch). Its companion workspace view,
[Plugin Development and Delivery Workspace](0002-plugin-dev-and-delivery-workspace.md)
(`WS-AD-0002`), covers the TypeScript plugin build, QA, GitHub Actions CI/CD, and BRAT
release bindings for this repository.

The structure of the `Vault Related Notes` Obsidian plugin itself is not part of
this view; [Workspace Architecture](../README.md) lists its description. In template-maintenance
repositories (where `workspace_mode` is not `derived`), the inherited control plane also
binds a `dev`/`main` projection flow; this derived workspace does not use a `dev` branch
or self-hosted runners.

##### Audience and Boundary

Maintainers, architects, QA inspectors, and AI agents use this model to locate the
owning policy or subsystem for governance, validation, provider adapters, and local
cooperative state. [Common vocabulary](../../../../.agents/knowledge/glossary.md)
defines reusable governance terms; the [workspace glossary](../../01.project/0002-glossary.md)
records this derived workspace's identity bindings (`LOCAL-WORKSPACE-NAME` and
`LOCAL-ACTIVE-MODE`). This document adds neither policy authority nor a Requirement
Disposition table, and contains no private state values, machine-specific paths, live-host
measurements, or Task progress.

#### Structure

##### Ownership and State

| Binding | Actual source or location | Owning concern |
| --- | --- | --- |
| Human and agent workspace policy | Project, process, quality, and environment owners under Stage 00 (`docs/00.workspace/**`) | Governance Architect for its named W-layer policies; Security Engineer owns Data Handling; [SDLC](../../03.process/0007-sdlc.md) Responsibility Layers names each owner and layer |
| Current workspace architecture | This control-plane view (`WS-AD-0001`), [WS-AD-0002](0002-plugin-dev-and-delivery-workspace.md) and [WS-AD-0003](0003-plugin-structure.md) under `docs/00.workspace/02.architecture/01.descriptions/` | System Architect; product requirements stay in Stage 01 |
| Current workspace maintenance | `docs/00.workspace/06.maintenance/0001-workspace-maintenance.md` | Ops Manager; the linked policy owner retains each operating rule |
| Common agent execution, enforcement, and machine contracts | `.agents/governance/`, `.agents/config/` (`interaction-policy.json`, `shared-memory-contract.json`, `workspace-runtime-profile.json`; `template-feedback.json` is a record, not a contract), `.agents/roles/`, `.agents/skills/`, and reusable prompt contracts | Canonical A/I owners; provider surfaces route here rather than copying meaning |
| Native provider metadata | Independent Claude (`.claude/**`), Codex (`.codex/**`), and Antigravity (`.agents/hooks.json`, `.agents/rules/antigravity-workspace.md`, `.agents/agents/code-reviewer.md`) adapters | Provider Support and native source owners; configured output is not runtime observation |
| Current product and execution records | Stage 01 Requirements, Stage 02 designs that are not implemented yet, Stage 03 Spec Packages, and Stage 05 Operations | Assigned stage roles; the owning Spec Task records execution evidence |
| Governance validation toolset | Hash lock in `scripts/setup/validation-env.lock`; workspace-owned `.workspace-env/venv` (Python `3.14.11`) and `.workspace-env/node-tools` | [Environment Readiness](../../05.environment/0001-environment-readiness.md) and `scripts/ws.sh` |
| Shared memory bodies, identity, and write guard | Main-worktree `.workspace-memory/` (`identity.json` 5-state machine, `memory.sqlite3`, optional `sessions.sqlite3` and `analysis.sqlite3`), `scripts/lib/workspace_memory_layout.py`, `scripts/harness/runtime-guard.py`, and `scripts/harness/memory-store.py` | Memory and Context; write fencing blocks non-`active` mutations; state stays untracked outside product distribution |
| Session capture and analysis | Main-worktree `.workspace-capture/` spool, capture database, and `analysis.sqlite3` | Capture/analyzer consumers and Ops Manager; no raw content is reproduced here |
| Temporary candidate and diagnostic state | Invocation-owned temporary directories and ignored `.workspace/**` support | The creating operation; never durable authority |

##### Components and Flows

The root router ([AGENTS.md](../../../../AGENTS.md)) leads to Stage 00 policy and one
canonical role. The selected procedure resolves a Stage 99 Registry profile and the
owning document before invoking `scripts/ws.sh` or `scripts/validation/*`. Generated
provider adapters under `.claude/**`, `.codex/**`, and Antigravity paths always route
back to the common owners under `.agents/` and `docs/00.workspace/` and never establish
a second policy source.

For the adopted cooperative tools, the main worktree is the state anchor reached through
the Git common directory. Linked worktrees share cooperative memory/capture services
while retaining their own working trees and indexes. An independent clone establishes its
own binding. A shared path or lease is not an OS sandbox, authentication boundary, or
proof of native provider access.

#### Runtime

##### Development and Validation

Governance validation runs through one shared selector (`scripts/validation/cli.py` and
`scripts/validation/validation_impact.py`) across authoring, commit, push, and PR stages.
Plugin-specific build, lint, typecheck, test, coverage, and release routes are detailed in
[WS-AD-0002](0002-plugin-dev-and-delivery-workspace.md).

| Event | Current input and consumer | Meaning boundary |
| --- | --- | --- |
| Authoring | Worktree changes enter `bash scripts/ws.sh validate --profile changed --base HEAD --stage author` and targeted validator commands | Author feedback does not certify staged or hosted bytes |
| Commit | Installed `pre-commit` and `commit-msg` hooks validate staged files via `scripts/validation/cli.py --profile changed --base HEAD --stage commit`, `markdownlint-cli2`, `gitleaks`, `oxfmt`, `oxlint`, and Commitizen | Mixed edits stay distinct; candidate drift rejects the observation |
| Push | Installed `pre-push` hook enforces direct-push refusal on `main` (`scripts/harness/protected-branch-push.py`) and plugin `typecheck` + `test:unit` | Ref protection and fast local checks are separate from full PR corpus checks |
| Pull request (`main`) | GitHub-hosted `ci-global.yml` runs selected pre-commit checks, `test-coverage` (when application paths change), and 2-shard `contract-tests` (parallel + serial) | The always-run `ci-result` aggregate accounts for selected outcomes; valid N/A differs from failure or missing execution |
| Publication (`main` tags) | `.github/workflows/plugin-release.yml` validates and publishes numeric version tags for BRAT (`WS-AD-0002`) | Local evidence neither proves hosted publication nor grants release authority |

Ordinary Markdown input shares one invocation index across five content leaves
(`document-contract-all`, `cross-links`, `document-relations`, `lifecycle-transitions`,
`final-index-style`), while `doc-readiness` and full `lifecycle-corpus` run at the PR
stage. Global contract changes broaden their consumer corpus; a missing base or unmapped
path fails closed. [Git Workflow](../../03.process/0003-git-workflow.md) and
[CI/CD Workflow](../../03.process/0001-ci-cd-workflow.md) own the operating rules.

##### Memory and Session Binding

The memory CLI (`scripts/harness/memory-store.py`) reaches shared state through the Git
common directory and checks source eligibility on retrieval. Capture hooks append
selected visible input to the local spool; a separate collector publishes archive events
idempotently; the analyzer reads the archive with its own cursors, lease, and candidate
state. Proposals reach durable memory or Task scope only through review; none of these
stores owns approval or acceptance.

[Workspace Maintenance](../../06.maintenance/0001-workspace-maintenance.md) owns the
maintenance schedule, bounded provider-call budget, and cleanup procedures (noting
Windows limitations where POSIX systemd timers and `O_NOFOLLOW` capture are unavailable).
Status or inspection commands can initialize local metadata; their names alone do not
guarantee a read-only probe.

##### Provider and CI Binding

Claude's native settings, Codex's native hooks (both wiring the question tool to
`scripts/harness/runtime-guard.py question`), and Antigravity's native projections
(`.agents/hooks.json`, `.agents/rules/antigravity-workspace.md`,
`.agents/agents/code-reviewer.md`) carry provider-local event routes while resolving
common Stage 00 and `.agents/` owners. [Provider Support](../../../../.agents/governance/provider-support.md)
distinguishes configured adoption from live runtime observation.

In this derived repository, all active CI/CD workflows (`ci-global.yml`,
`ci-security.yml`, `pr-lint.yml`, `labeler.yml`, `stale.yml`, `plugin-release.yml`) run
exclusively on GitHub-hosted `ubuntu-latest` runners against `main` (no self-hosted
runners and no `dev` branch). [Operations](../../../05.operations/README.md) owns the
concrete QA and CI/CD operator guide (`GDE-0003`).

#### Verification

##### Evidence and Limits

Architecture and document checks establish owner, link, relation, and profile consistency.
Actual hook execution, CI runs, security scans, and human acceptance remain separate
observations recorded in the owning Spec Task. Neither this control-plane description nor
a workflow file proves live runtime execution or grants authorization to mutate active
state, copy private archives, or alter provider credentials.

#### References

##### Canonical Owners

- [Plugin Development and Delivery Workspace](0002-plugin-dev-and-delivery-workspace.md)
- [SDLC responsibility map](../../03.process/0007-sdlc.md)
- [CI/CD Workflow](../../03.process/0001-ci-cd-workflow.md)
- [Git Workflow](../../03.process/0003-git-workflow.md)
- [Environment Readiness](../../05.environment/0001-environment-readiness.md)
- [Memory and Context](../../../../.agents/governance/memory-and-context.md)
- [Provider Support](../../../../.agents/governance/provider-support.md)
- [Workspace Maintenance](../../06.maintenance/0001-workspace-maintenance.md)
- [Designs not implemented yet](../../../02.architecture/README.md)
- [Operations hub](../../../05.operations/README.md)
- [Document forms hub](../../../99.templates/README.md)
