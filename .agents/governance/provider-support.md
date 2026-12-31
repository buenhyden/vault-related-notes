---
title: "Provider Support Matrix"
version: "8.7.2"
type: "governance/provider"
status: "active"
owner: "Governance Architect"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes provider support", "layer": "provider"}
---
# Provider Support Matrix

## 내용 계약

### 본문과 규칙

#### Purpose

Separate product support, repository adoption and execution evidence for common
governance capabilities in Claude, Codex and Antigravity.

#### Runtime Surface

This matrix covers `.claude/**`, `.codex/**`, the Antigravity native files under
`.agents/`, the two root routes, and common
validation through `bash scripts/ws.sh validate`.

The adopted Codex surface is `.codex/README.md`, the authored
`.codex/role-projections.json`, generated `.codex/agents/*.toml` and
`.codex/config.toml`. That config contains only `[memories]` with
`generate_memories = false` and `use_memories = false`, so native Codex memory
never becomes a second, provider-private context store; any other key fails
`scripts/validation/runtime_contracts.py`. It declares no main-session model,
reasoning effort, sandbox or other native feature through repository settings.
Codex applies a project config only in a trusted project, and user or managed
configuration can still override it; the static check does not prove the
effective session setting. User and external runtime
configuration remains outside this surface and must be preserved.

#### Provider Mapping

| Capability | Claude | Codex/GPT | Common authority |
| --- | --- | --- | --- |
| Root instruction | native `CLAUDE.md` imports the common `AGENTS.md` | native `AGENTS.md` hierarchy | Stage 00 bootstrap and policies |
| Folder instruction | a folder `CLAUDE.md` imports the folder `AGENTS.md`; the root rule to read the closest one also applies | native hierarchy down to the working directory; the advisory `PreToolUse` hook delivers the routers below it | folder routers; links only to owners |
| Role adapter | generated native `.claude/agents/*.md`; static contract checked | generated native `.codex/agents/*.toml`; static contract checked | common role/class manifest, native sources, canonical roles and model policy |
| Role permission | `tools` allowlist on every role; `code-reviewer` has Read, Grep and Glob | inherits the parent session sandbox and approvals; role files declare no session permissions | canonical `Allowed Changes`, projected through native sources |
| Hooks | adopted advisory SessionStart, Git delivery guard, session capture and separate native request intake on UserPromptSubmit, and the edit check on PostToolUse; folder routers arrive through folder `CLAUDE.md` imports | adopted folder router, session capture, SessionStart analysis and template-feedback notices and separate native request intake on UserPromptSubmit, and the edit check on PostToolUse in `.codex/hooks.json`; project and exact hook trust still apply | native events route to the common [handoff procedure](../prompts/agent-handoff.md#native-request-intake); context delivery is not user display or authorization |
| Skills | generated `.claude/skills/*/SKILL.md` routes; explicit invocation requested | common `.agents/skills/*/SKILL.md`; implicit invocation disabled in generated metadata | common body and provenance under `.agents/skills/`; native loading and enforcement require separate evidence |
| Provider context | transient and non-authoritative | transient and non-authoritative | no provider context ownership |
| Common validation | `bash scripts/ws.sh validate` | `bash scripts/ws.sh validate` | `scripts/validation/**` |
| MCP | explicit approved opt-in | explicit approved opt-in | no tracked default server |

##### Native File Support

Product support below comes from the official
[Claude Code](https://code.claude.com/docs/en/) and
[Codex](https://learn.chatgpt.com/docs/) documentation read on 2026-10-27.
A listed path proves neither loading nor enforcement; those need the native
evidence named in Gaps and Fallbacks.

| Provider | Path | Product support | Repository adoption |
| --- | --- | --- | --- |
| Claude | `CLAUDE.md` with `@path` imports | managed, user and project files concatenated from broadest to closest | adopted as the thin root shim importing `AGENTS.md`, and as a folder `CLAUDE.md` holding only a heading and `@AGENTS.md` beside each folder router |
| Claude | `.claude/settings.json` | shared project settings: permissions, hooks, env | adopted |
| Claude | `.claude/settings.local.json` | personal local overrides above project and user settings | ignored by Git; never authored here |
| Claude | `.claude/rules/*.md` | modular instructions; only the `paths` frontmatter key is read | not adopted |
| Claude | `.claude/skills/*/SKILL.md` | Skills; managed beats user beats project on a name clash | generated routes to `.agents/skills/` |
| Claude | `.claude/agents/*.md` | subagents; `name` and `description` required | generated role adapters |
| Claude | `.claude/commands/*.md` | legacy commands merged into Skills; a Skill wins on a name clash | not adopted |
| Claude | hooks in settings | events merge across levels with no strict override order | advisory `SessionStart` (`.claude/hooks/session-start.sh`), the `PreToolUse` Bash and PowerShell guard `.claude/hooks/git-delivery-guard.py`, the `PreToolUse` question budget `scripts/harness/runtime-guard.py question` on `AskUserQuestion`, the `PostToolUse` edit check `scripts/harness/edit-check.py` on `Edit` and `Write`, `scripts/harness/session-capture.py` on `SessionStart`, `UserPromptSubmit`, `Stop`, `StopFailure`, `PostToolUseFailure` (failed tool calls only), `SubagentStop`, `PreCompact` and `SessionEnd`, plus separate `native-request-brief.py hook --provider claude` on `UserPromptSubmit` |
| Claude | `.claude/output-styles/` | custom response styles chosen by `outputStyle` | not adopted |
| Claude | `.claude/agent-memory/`, `.claude/agent-memory-local/` | per-subagent memory selected by the `memory` field | not adopted; the shared memory store is the only memory |
| Codex | `AGENTS.md` hierarchy | `AGENTS.override.md`, then `AGENTS.md`, per directory from root to working directory | adopted as the common entrypoint and the folder routers; `AGENTS.override.md` not adopted |
| Codex | `.codex/config.toml` | project config, loaded only in a trusted project | adopted with `[memories]` off only |
| Codex | `.codex/agents/*.toml` | one subagent per file; `name`, `description`, `developer_instructions` required | generated role adapters |
| Codex | `.codex/rules/*.rules` | experimental Starlark command rules; most restrictive decision wins | not adopted |
| Codex | `.codex/hooks.json` or `[hooks]` | hooks need review and trust; all matching hooks load | `.codex/hooks.json` adopted with the folder-router `PreToolUse` and `PostCompact`, the `PreToolUse` question budget `scripts/harness/runtime-guard.py question` on `request_user_input` and `request_user_input_async`, the `PostToolUse` edit check `scripts/harness/edit-check.py` on `apply_patch`, `scripts/harness/session-capture.py` on `SessionStart`, `UserPromptSubmit`, `Stop`, `SubagentStop`, `PreCompact`, `PostCompact` and `SessionEnd`, the `SessionStart` analysis notice and template-feedback notice (`.agents/skills/template-feedback/scripts/template-feedback.py notice`), plus separate `native-request-brief.py hook --provider codex` on `UserPromptSubmit`; `[hooks]` in config not adopted |
| Codex | `hooks/*.py` | not documented as a hook location | not adopted |
| Codex | `.agents/skills/*/SKILL.md` | Skills read from `.agents/skills` up to the repository root | adopted as the common Skill source |
| Codex | `agents/openai.yaml` in a Skill | display and `allow_implicit_invocation` metadata | generated; implicit invocation off |

Each native adapter routes to one canonical `roles/<id>.md` file. The closed
[common manifest](../roles/role-projections.json) assigns descriptions and abstract
model classes to the canonical role filenames. Each provider owns its native
source: [Claude](../../.claude/role-projections.json) and
[Codex](../../.codex/role-projections.json). Those sources own concrete models,
effort, permissions, Skill metadata and eligibility restrictions. The renderer
combines them through registered Stage 99 forms. Common model policy owns
selection intent; validation compares source sets and deterministic bytes
without treating either provider's generated adapter as the other's source.

This repository's sources are configured. Claude classes use family aliases, so
they follow the newest model of each family the subscription serves; Codex
classes name the newest released model IDs, whether or not the current account
can reach them. Generated release and new derived intake
retain native discovery and permission metadata with `model_selection: intake`,
four empty class mappings and an empty native model policy. Actual runtime
inheritance and destination account/model selection require separate intake
evidence; an absent model field proves no concrete model or account access.

#### Gaps and Fallbacks

**Restricted review routes.**

Environment Readiness owns the common boundary and resource contract. The
[Codex](../../.codex/README.md#restricted-native-review-invocation) and
[Claude](../../.claude/README.md#restricted-native-review-invocation) notes provide
supported invocation mechanics. Select a restricted native parent and a new
review context, not another role label inside a writable implementation parent.
CLI model authentication may use the current account's backend while task tools
remain unable to read its stores or perform arbitrary network operations.

Observe source reads, actual denied writes and the necessary separate review on
isolated dummy/source snapshots. Record enforced/failed/unobserved/unsupported,
source-write outcome and actual tool/shell/MCP/hook surface separately. The
existing Tool and Config markers owned by Quality Standards reject explicit
contradictions but authenticate neither identity nor OS enforcement. Historical
unannotated evidence remains scoped to its original observation. A successful
CLI route does not repair or prove Desktop/SSH/Cloud routes. Representative
provider capability observations are reused while their relevant inputs match;
no multiple-provider review is added to ordinary changes or CI events.


- Repository checks establish syntax, routing and generated bytes. Report
  product support, repository adoption, account access, native invocation and
  observed enforcement separately in the owning Task. A static pass cannot
  establish the latter three. Historical runtime/account readings remain in
  their evidence records and Git history, not current authority in this matrix.
- Claude's advisory SessionStart script reports branch and changed-path count
  on each invocation. It performs no quality suite or authorization decision
  and ignores stdin. Direct tests cover root/error, repeated invocation and
  caller deadline behavior; they do not prove native event delivery or that a
  provider invokes it exactly once. The configured hook timeout requires
  separate runtime evidence of enforcement.
- Neither provider loads a folder `AGENTS.md` below its working directory by
  itself in this repository: Codex reads the root-to-working-directory chain,
  and a headless Claude session with default settings did not receive a
  folder router after a Read. Claude therefore reads each router through a
  folder `CLAUDE.md` holding only a heading and `@AGENTS.md`; nested memory loads on a
  Read, Write, Edit or single-file Bash read in that folder and again after
  compaction. Codex runs one advisory `PreToolUse` hook,
  `scripts/harness/folder-router-context.py`, that returns the nearest tracked
  folder `AGENTS.md` of each touched path as `additionalContext` when first
  seen or when its contents change. Path discovery includes bounded literal
  `bash` and `sh` command strings and uses the reported working directory.
  The hook performs no shell expansion or permission decision. It keeps
  its delivery record under ignored
  `.workspace/diagnostics/hooks/folder-routers/`; a `PostCompact` entry clears
  that record so routers arrive again after compaction. Codex runs
  these hooks only in a trusted project after the operator trusts them with
  `/hooks`; otherwise the root `AGENTS.md` closest-folder rule is its only
  route. Apart from these, the guards above and the session hooks below
  (the event table under Native File Support is the one list), the project adopts
  no other hook in either provider and adds no duplicate hook store.
- The edit check runs Oxfmt and Oxlint, and Ruff on Python, read-only on the
  files one edit touched and returns a finding to the model with exit code 2. The edit stays, and the
  hook writes no file. A missing tool, a Ruff that cannot run, unreadable
  input or a timeout passes in silence, because the commit hook and CI run the same checks. Antigravity
  gets no edit check: its `PostToolUse` can only replace a tool result.
- Codex's adopted Skill source is `.agents/skills/`; the Claude Skill routes
  are generated from it. Explicit-only invocation is the repository policy.
  Metadata or a discovered package alone proves neither activation nor native
  enforcement. The adapters preload no Skill; read its common body before use.
- Confirm repository trust, loaded configuration layers and installed runtime
  behavior when observing native delegation. Codex delegation names the
  canonical `agent_type` with `fork_turns="none"` as the
  [Codex surface](../../.codex/README.md) states; the common `AGENTS.md` carries
  no provider syntax. Avoid call-level model overrides that replace the
  approved adapter route. A full-history fork is not evidence of that route.
  User-level roles, overrides and account settings remain outside repository
  ownership; do not modify them to make a check pass.
- Each native source declares role model classes and effort. Claude also
  projects its role tool allowlists. Codex role files carry no session
  permission settings. Subagents inherit the parent's actual sandbox and
  approvals. Preserve configured role policy and mappings unless the approved
  operation prepares intake output under Model Policy. Read the resolved
  main-session values, configuration layers and feature activation from an
  authorized runtime observation before claiming that they applied.
  The [model policy](./model-policy.md) owns prospective Task profiles and
  approved fallback conditions. An unavailable route stays unavailable without
  that approval; a static alternative is not automatic substitution.
- Role write paths remain a contract and review boundary. Claude's
  `code-reviewer` receives Read, Grep and Glob. The caller supplies the diff,
  changed-path inventory and verification evidence from the current candidate.
  If required evidence is missing, return to the caller for that input. The
  role allowlist constrains provider tools and grants no OS isolation or file
  path confinement. Other roles can have a different tool set. When a Codex
  review requires enforced read-only access, select and verify a restrictive
  parent session before delegating. Its effective restrictions must include
  any sensitive paths the reviewer cannot read. A role label neither changes
  the parent's sandbox nor enforces a named file scope.
  A Claude subagent `permissionMode` is ignored while the parent session runs
  in auto, acceptEdits or bypass mode, and plan mode does not make Bash
  read-only, so the projection sets none. The project `deny` and `ask` rules
  below also bind subagents. Claude's enforcing PreToolUse hooks are the
  Git delivery guard and the question budget. The Codex folder-router PreToolUse hook stays advisory. When
  a Codex reviewer session cannot confirm an effective read-only sandbox, its
  native permission outcome stays unverified. A handoff or role label does not
  supply that permission. Record native enforcement separately from projection.
- `.claude/settings.json` denies destructive commands and reading or editing
  secret files (the gitignored `.env` files and `secrets/`, key files, SSH,
  cloud and CLI credentials; the tracked `.env.example` stays readable),
  allows the Git delivery actions on the user's list in
  [Approval Boundaries](../../docs/00.workspace/04.quality/0001-approval-boundaries.md) (commit, push, PR create,
  view, checks, list, status, diff, review and merge, tag, release, workflow,
  run and `versioned-release.py`), asks before remote changes, hard reset,
  clean and repository edit as it did before the delegation, and denies only
  the two actions the user excluded: an `--admin` merge and a push to `main`
  or `dev`. It disables bypass-permissions mode and sets
  `autoMemoryEnabled: false`, so native auto memory never becomes a second,
  provider-private context store; `scripts/validation/runtime_contracts.py`
  checks those declarations. Read and Edit rules cover Claude's file tools,
  the file commands Claude Code recognizes in Bash and redirection targets,
  not a script that opens files itself; Bash rules match command text, so a
  reworded command is not caught; only the sandbox enforces at the OS level.
  For the two exclusions [Approval Boundaries](../../docs/00.workspace/04.quality/0001-approval-boundaries.md)
  R10 names, `.claude/hooks/git-delivery-guard.py`, a PreToolUse hook on Bash and PowerShell, enforces
  only those two limits, and the settings deny both tools the same text forms. A
  PowerShell command is first rewritten to the shell syntax the guard reads. It strips comments, continuation lines and heredoc
  bodies, splits each command into simple commands, drops redirects, looks
  past variable prefixes and the wrappers `env`, `sudo`, `nice`, `timeout`,
  `stdbuf`, `rtk` and the like (with their option values), into `bash -c`
  (and `-lc`, `-ic`), and follows a literal `cd`, `env -C`, `-C`,
  `--git-dir`, `--work-tree` and `GIT_DIR`. It denies `gh pr merge` with
  `--admin` (flags and `-R` anywhere) and a `git push` (or `git send-pack`,
  or a `-c alias.*` push or send-pack) that reaches `main` or `dev`: a destination, a
  deletion, a glob that can match either, the matching refspec `:`,
  `--all`, `--branches` or `--mirror` (or a prefix of them), and a bare push
  whose branch, upstream, `pushRemote`/`remote.pushDefault` refspecs or
  `push.default=matching` reaches either; a `git send-pack` with no ref,
  which sends the matching refs, with `--stdin`, whose refs it cannot read,
  or with `HEAD` or `@` on a protected branch is denied too. It asks on a push line when it
  cannot resolve the branch (an unfollowable `cd`, a `checkout` or `switch`
  earlier on the line, an unknown git global option, git failing or its
  10-second deadline), on an unparseable line holding `gh pr merge`,
  `git push` or `git send-pack`, and on a skipped heredoc body line holding
  one of them when no other line decided. Everything else gets no
  decision. It does not read, and so does not refuse: the dashed programs
  (`git-push`, `git-send-pack`), a branch that is a symbolic ref to `main`
  or `dev`, `eval`, a Bash command written as the condition of `if` or
  `while`, Bash `{ }` bodies, `Invoke-Expression`, `Start-Process`,
  a PowerShell script passed without `-Command` or `-c`, `-EncodedCommand`,
  dot-sourced programs, array arguments, curly quotes, `.cmd` shims, `wsl`, variable,
  expansion and substitution forms (`$x`, `$'…'`, `{a,b}`, `$(…)`), shell
  aliases (`gp`, `gpf!`), git config file aliases and `!` shell aliases
  (`-c alias.x='!…'`), `nocorrect`/`noglob`, commands in a script run by
  file or in another interpreter's string, commands run through another
  program's option (`sort --compress-program`, `--receive-pack`),
  unlisted or shell-acting wrappers (`doas`, `su -c`, `script -c`,
  `env -S`) and abbreviated wrapper long options, `git` reached under
  another name (`hash`, `PATH`), a numeric word before a separated
  redirect, a redirect glued to a control operator, HEAD moves other than
  `checkout` and `switch`, an unknown global option in front of a
  `checkout`, clients other than Claude, and the
  GitHub web interface and API. The guard reads plain forms only, so this list is not exhaustive. `git send-pack` runs no
  pre-push hook, so its unread forms have no backstop. For pushes the native
  pre-push guard is the backstop once each clone runs
  `bash scripts/harness/install-push-guard.sh`. Check the effective hook chain
  for the actual checkout before claiming it protects a push. Merges have no backstop: a forced merge in a form the guard does
  not read is a conduct rule only. Server-side protection alone covers a
  client that skips hooks, the web interface and the API. The Read denies cover Claude's
  file tools, not a file another command reads: `gh release upload` of a key
  file or a commit message taken from a secret path with `-F` is not refused
  by them; Data Handling's scanning and review stay the control for that. Deny and ask rules outrank any allow, so a user or local allow cannot
  override these project deny and ask rules, but managed settings can;
  the static check does not prove the effective session setting. This is
  a safety permission surface, separate from resource budgets and the advisory
  SessionStart hook. Static checks do not prove native refusal or Codex parity.
  An approved document describing a command does not execute it or change a
  deny setting. Classify the actual operation under
  [Approval Boundaries](../../docs/00.workspace/04.quality/0001-approval-boundaries.md); preserve native sandbox and
  deny decisions without command variants or wrapper evasion.
- Native hook evidence includes the installed version, event, effective trust
  and the follow-up tool result. A process exit or hook response marked
  successful does not establish a decision. Verify that the intended action
  was denied using the provider's decision fields and the resulting tool
  behavior. Treat a malformed hook response as an error and check whether
  the provider continued the tool.
- Native request briefing enters through one separate `UserPromptSubmit`
  intake per provider, registered alongside unchanged session capture. It supplies a private
  current-request reference and the common handoff route, not an automatic
  interpretation, display receipt or approval. The assistant compares the
  actual request and source, displays its understanding before mutation, and
  uses the same explicit Task-backed checker for start/resume/delegation.
  Hook trust, actual invocation/context, user-visible message and first change
  are separate observations. A representative local CLI observation never
  proves Desktop, SSH or Cloud. Unobserved/unsupported routes use the explicit
  current-request handoff fallback; they do not inherit CLI automation success.
  The private intake state named by the common handoff owner is excluded
  by existing release projection and is neither a history database nor a new
  authority store. Raw prompt content remains with the separately governed
  capture path; no second briefing archive is created.
  Memory access enters through the governed shared store. Session capture
  enters through the provider hooks that call `scripts/harness/session-capture.py`
  under [Memory and Context](./memory-and-context.md) Requirements item 11; it
  takes the visible text from the hook input and never parses a transcript. A
  missing, delayed or private transcript provides no completeness evidence.
  Capture and native request intake open files with POSIX no-follow flags that
  Windows Python lacks. On a Windows host capture reports `CAPTURE_FAILED` and
  records nothing, and intake tells the session to use explicit
  current-request intake; the session continues.
  Scheduled analysis of that archive runs from a systemd user timer that calls
  `scripts/harness/session-analysis.py` under Requirements item 12; its one
  model path is headless Claude Code with no tools, and both providers' session
  start only reads its one-line notice.
- Both providers' session start also runs the `notice` of the Skill
  `template-feedback`. It prints one line when a week has passed without a
  report to the template and the user has the reports switched on, or, when no
  valid decision is recorded, one line that asks for it. It sends nothing,
  writes nothing and never stops a session.
- Unsupported or unobserved behavior remains a named gap with owner and resume
  condition. A script approximation is not native parity. Enabling an
  executable integration requires approval and a rollback route; return
  failures, not-run checks and required decisions even in a concise output.

Product format references: [Codex Skills](https://learn.chatgpt.com/docs/build-skills),
[Codex Hooks](https://learn.chatgpt.com/docs/hooks),
[Codex Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents),
[Codex Plugins](https://learn.chatgpt.com/docs/build-plugins),
[Claude Subagents](https://code.claude.com/docs/en/sub-agents),
[Claude Hooks](https://code.claude.com/docs/en/hooks),
[Antigravity Hooks](https://antigravity.google/docs/hooks) and
[Antigravity Subagents](https://antigravity.google/docs/subagents). Product documentation is
not repository activation or execution evidence.

##### Native Brief Route

Each surface proves its own brief route. A local CLI observation does not
transfer to Desktop, SSH or Cloud; use explicit current-request intake there
until the owning Task records an observation for that surface.

Local CLI routes were observed only on Linux in derived checkouts, with Claude
2.1.328 and Codex 0.169.0; Git history keeps those readings. They are not
current evidence for another version or host.

- Claude: pass the current common
  [Native Request Intake](../prompts/agent-handoff.md#native-request-intake)
  procedure through supported `--append-system-prompt`, then supply genuinely
  verified current Task/source facts to the initial response. The
  `SendUserMessage` route is unproven here; use it only under the conditions
  that procedure states.
- Codex: the trusted project hooks deliver the intake, and the brief is the
  assistant text that precedes the first change.

The receiver labels its pending checks and compares
actual inputs before its own Write. Native context, readiness, actual display
and human acceptance remain different facts.

##### Antigravity Provider Surface and Task Question Budget

Antigravity (`provider_id: "antigravity"`) is the third common provider target
alongside Claude and Codex. It is distinct from Gemini CLI and from Gemini model
identifiers: Gemini CLI configuration or observations are never treated as
Antigravity readiness or acceptance.

- **Discovery surface**: Root `AGENTS.md` and common `.agents/skills/` are
  shared; provider-native hook, agent, and trigger-rule files under `.agents/`
  are owned per file as `native-asset` projections separate from common
  `.agents/governance/` and `.agents/roles/` policy owners. Native loading,
  hook delivery, and sandbox isolation remain
  `NOT_OBSERVED` until verified on an installed host runtime.
- **Hooks**: `.agents/hooks.json` maps a hook name to its events. It runs
  `scripts/harness/runtime-guard.py` on `PreToolUse`, its question budget on
  `ask_question`, and
  `scripts/harness/session-capture.py` on `SessionStart` and `Stop`. Antigravity
  reads a decision only from a hook that exits 0 with JSON; a crash, timeout or
  other exit lets the tool call through. The guard therefore turns its own
  exceptions into a denial, but a missing interpreter or a timeout still lets the
  call through. Its matcher covers every tool, so while an existing
  shared memory identity is not `active` it denies reads too; without an identity
  file it allows the call. Recover from outside Antigravity. A
  linked worktree reads the main worktree's identity, and one whose `gitdir`
  pointer does not resolve on the current system is denied. `PreToolUse` has no context output, so folder routers reach
  Antigravity only through `.agents/rules/antigravity-workspace.md`. Hook input
  carries no final assistant message, so capture keeps lifecycle markers only.
- **Models**: every model class is meant to run at high effort, the same as in
  the Claude and Codex role manifests; the user selects it, and the repository
  cannot enforce it. The `reasoning`, `operations` and `implementation`
  classes use Gemini 4 Neon, `gemini-4-neon-high`; the `bounded` class uses
  Gemini Helium, `gemini-helium-high`, the newest fast model. Start a session
  with `agy --model <name>`, or select the model and High in the App. An agent
  file cannot name a model: its `model` field accepts only `inherit`, `flash` or
  `pro`, which are selection rules and not model names. The projection uses
  `inherit`, so the reviewer, a `reasoning` role, runs on its session's model;
  start that session on Neon. `agy models` lists the current names.
- **Subscription and parallel boundary**: Parallel execution uses the parent
  subscription session's native subagent mechanism; API keys, ADC/Vertex payg,
  or external CLI worker pools do not satisfy native parallel requirements.
- **Task-wide question budget**: Machine values live solely in
  `.agents/config/interaction-policy.json` (`2.0.0`). The limit binds every
  agent across parent, child, resume, provider changes and worktree handoffs,
  with no plain-text bypass. `scripts/lib/question_budget.py` validates the
  policy and provides a per-task ledger that counts individual question items,
  marks lost receipts as `unknown` without automatic refund, and refuses on
  store or policy errors. `scripts/harness/runtime-guard.py question` calls that
  ledger before each question tool call: Claude `AskUserQuestion`, Codex
  `request_user_input` and `request_user_input_async`, and Antigravity
  `ask_question`. It denies a call that would pass the limit, a call it cannot
  read, a store it cannot use and any call while an existing memory identity is
  not `active`. A denial approves nothing: an action that needs
  the user's approval stays undone.
  - A task is the work branch of the working directory that the provider reports,
    so another provider, session or worktree on that branch shares its budget. When
    that directory is unknown or outside this repository, the checkout that runs
    the hook counts instead. On
    `main`, `dev` or a detached head the session is the task. A new branch, a new
    memory generation or a removed ledger starts a new budget.
  - An identical question counts once. A question that the user dismisses counts.
  - The ledger lies in the main worktree under `.workspace/diagnostics/hooks/question-ledger/`, one file
    for each task, and holds hashes and times, no question or answer text.
  - Questions in plain text pass no hook, so not asking them stays agent conduct.
    A missing interpreter, a Python older than 3.14 or a hook timeout lets the
    call through. Codex runs the
    hook only after the operator trusts it, and that its hooks cover these tools
    follows from its source, not from an observed run.

#### Related Documents

- [Claude](../../.claude/README.md)
- [Codex/GPT](../../.codex/README.md)
- [Common role manifest](../roles/role-projections.json)
- [Role routing](./role-routing.md)
- [Model policy](./model-policy.md)
- [Harness governance](./harness-library.md)
- Projection manifest schema (`docs/99.templates/01.contracts/provider-role-projections.schema.json`)
