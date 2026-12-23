---
title: "Agent Handoff Contract"
version: "7.2.0"
type: "governance/prompt"
status: "active"
owner: "Governance Architect"
updated: "2026-12-23"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Agent Handoff Contract

## 내용 계약

### 본문과 규칙

#### Purpose

Let a receiver resume one bounded assignment from current Task evidence and
public working state. A handoff transfers context, never human authorization
or another provider's private session state.

An ordinary request needs only [Native Request Intake](#native-request-intake).
Read the rest when work moves to another runtime, session or worktree owner, or
resumes from a packet.

#### Scope

Applies across runtimes, sessions and worktree owners, and never widens what
the receiver may do: its canonical role and current approval decide that. A
packet bound to another repository or worktree is re-derived there after
reconciliation; it is not accepted by ignoring an identity mismatch.

#### Inputs

The Task's Scope > Inputs and Authority section owns one fenced JSON object with a
`handoff_assignment` member. The external assignment file supplied to the
checker contains that member's value and must equal the current Task record.
The Task keeps its one Baseline Git revision evidence row; do not add a second
baseline ledger. The Registry owns the Task's document shape.

The value of `handoff_assignment` holds exactly these fields:

| Assignment field | Required meaning |
| --- | --- |
| `goal`, `non_goals`, `success_criteria` | One concrete outcome, at least one explicit exclusion and an observable completion condition. |
| `role`, `writer` | Canonical role and the one named writer for this assignment. |
| `read_paths`, `write_paths`, `changed_paths` | Explicit repository-relative files that exist. The read list is never empty; an empty write list is read-only and every write path stays inside `approval.scope`. `changed_paths` equals the files in the write list that Git reports as changed. |
| `approval` | Current receipt with `reference`, ISO `date`, `action` and exact `scope`. A Task with execution items also requires the authorized in-progress `item_id`. The receipt does not authenticate the human instruction. |
| `verification` | At least one entry, each with an observed `command`, integer `exit_code` and `revision` selector `BASE` or `HEAD`. A `HEAD` entry also requires `attested_current: true` from the sender. |
| `redaction` | `attested: true` and a named `attestor`, after checking the selected content is secret-free. Unknown classification blocks persistence. |
| `blockers`, `not_run` | Explicit lists, including empty ones. Each blocker names exactly `issue`, `owner` and `resume_condition`; each not-run check names exactly `check`, `owner` and `resume_condition`. |
| `partial_result`, `next_action` | Work to preserve and the next authorized step, including what must not be replayed. |
| `local_assignments` | Supplied `writer` and `paths` entries used to detect a local overlapping writer; this is not a global lock. |
| `selected_facts` | Explicit list of admitted common-knowledge files, or an empty list making no fact claim. Their review and freshness follow Memory and Context. |

An older record may also hold `budget`. It is compatibility metadata only and
never gates currently authorized execution; no work deadline, reserve or
attempt-budget reapproval is required.

The checker derives repository and common-Git identity, worktree, branch, owning
Spec and Task IDs, baseline and current commits, and hashes of the Task, its Spec
and Plan, the Registry, and the selected read, changed and fact paths. The
baseline must remain an ancestor of the current HEAD.
`BASE` describes historical baseline evidence; `HEAD` is reserved for evidence
actually observed on the current state. The sender attests it because resolving
a selector cannot prove that a command ran on those bytes. Do not change an old
result to `HEAD` to make a stale packet pass.

#### Output Contract

##### Native Request Intake

[SDLC intake](../../docs/00.workspace/03.process/0007-sdlc.md#contract) owns
request understanding and authority. This section owns how a request is
identified and how the understanding reaches the user.

1. Take the current request from the user's actual message. A supported
   `UserPromptSubmit` hook also returns a private current-request file, its
   `request_ref` and its digest. When intake is unavailable, failed or
   unsupported, use explicit intake: take the request from that message alone,
   and write the request record of
   [Explicit Task Binding](#explicit-task-binding) only when a packet or brief
   check needs one. Never reuse an old file merely because it exists.
2. Discover read-only, and compare the request with the current Task, source and
   material inputs. Facts that the caller supplied as verified may be cited with
   their provenance and your pending checks; do not claim that you read those
   files, and complete the checks before the change.
3. Before the first write or edit tool, or a shell command that changes files,
   send a separate user-visible message with the `request_ref`, when there is
   one, and a concise understanding: goal, scope, preserved and changed behavior,
   material assumptions, questions and selected checks. If a material input
   later differs, update the understanding before the change.
4. When work moves to another runtime, session or worktree owner, or resumes from
   a packet, pass the request file as `--request` under Explicit Task Binding.

Use the surface's own message channel: assistant text, or `SendUserMessage` on
Claude CLI when `--brief` is enabled and the tool is available. The message
tool's successful result with its content is the display evidence on that
surface; an unsupported surface stays unobserved. Internal reasoning, tool
arguments, injected context, a `discovered` or `ready` record and a final
response after writing are not display evidence. Record observed event, message and
mutation order only in the owning Task's representative capability evidence; it
is no screenshot gate on ordinary work.

Partial ambiguity holds only its affected assignment; an independent assignment
continues on its own valid brief under the same strict validator. After an
evidence-only change, assess the impact, re-project the affected hash or baseline and briefly confirm the retained scope; do not
fabricate current verification or repeat unaffected research.

The hook, `scripts/harness/native-request-brief.py hook --provider <provider>`,
binds the prompt digest and the provider, workspace, session and turn into one
request file and an empty lock file for each session under
`.workspace/repo-support/dispatch/native-brief/`, which release projection
excludes. It stores no raw prompt and reads no transcript or memory; session
capture is a separate silent hook. New turns with the same text have distinct
identities. Repeated delivery with the same key and content is idempotent, and
a reused key with changed content is an identity conflict. Without a usable turn
key each delivery gets a fresh nonce, so duplicates are not detected. Keys do
not authenticate late replay; compare the actual current request yourself. No
history database is created to infer approval.

##### Explicit Task Binding

Run `scripts/harness/validate-handoff.py` from the current worktree. On native
Windows every command exits `2` without writing: the checker accepts only POSIX
paths and needs the POSIX no-follow flags. Run it from Linux or WSL; otherwise show
the understanding, record the packet as not run in the owning Task, and do not
claim a validated handoff.

Use one brief for the confirmed request, Task, paths and checks. Keep source
facts and assumptions distinct, and ask only about an unresolved choice that
affects execution.

Without a hook-supplied request file, provide a repository-confined private JSON
record with exactly `request_ref`, `request_revision`, `request_digest` and
`state`. The digest is the lowercase SHA-256 of the current request supplied
through the authorized channel; the state is `active` or `withdrawn`. Keep the
raw request out of the file. The receiving caller obtains current identity and
withdrawal state independently of the sender's description and of memory.

Every command takes the same three inputs, shown below as `<inputs>`:
`--task <task-path> --assignment <assignment-json> --request <current-request-json>`.

```bash
# 1. Project a discovered brief from the Task.
python3 scripts/harness/validate-handoff.py prepare-brief <inputs> --risk <risk> --output .workspace/repo-support/dispatch/<brief>.json
# 2. After review, the sender creates a new packet; an existing file is refused.
python3 scripts/harness/validate-handoff.py create <inputs> --brief <brief-json> --output .workspace/repo-support/dispatch/<packet>.json
# 3. The receiver accepts it.
python3 scripts/harness/validate-handoff.py accept <inputs> --brief <brief-json> --packet <packet-path> --confirm-authorization <current-approval-reference>
# 4. Before the affected write, check the real action and every path.
python3 scripts/harness/validate-handoff.py check-brief <inputs> --brief <brief-json> --action <approved-action> --write-path <path> --confirm-authorization <current-approval-reference>
```

- Step 1: the brief makes no approval claim beyond its reference. Its risk must
  meet or exceed the current Task's Review risk; a lower classification is
  rejected. Review facts, assumptions, constraints and questions, and set the
  record to `ready` only once the actual request is understood and the affected
  scope has no unresolved question. Keep the record ignored.
- Step 2 also runs as `bash scripts/ws.sh dispatch <type> <slug> --task <task-path>
  --assignment <assignment-json> --brief <brief-json> --request <current-request-json>`,
  in that order.
- Step 3: first compare the human instruction, including its current scope,
  revision and withdrawal.
- Step 4: repeat `--write-path` for several paths under one authorized action.

Format 3 binds the brief and the current repository state; re-derive an earlier
packet from the current request before resuming. A new packet refreshes no
evidence. Exit `0` reports the checked
structure plus the caller's attestations; it does not grant approval or prove
secret freedom. Exit `2` is incomplete and stops resume. The checker launches no
model, intercepts no native tool and acquires no human authority; native trust,
permission and sandbox still apply.

Before writing, the receiver records its role, next-action approval
classification, identity and hash comparison, and any stale or unresolved field
in the owning Task. A read-only receiver returns this record to the Task owner.

Resume requires an approved Spec and Plan, safe typed direct-parent identity and
path resolution, and actual in-progress work in the Task under the Registry
contract. Re-review of a parent preserves Task facts while stopping active
execution and completion. A blocked item stops its handoff and overall
completion; another authorized in-progress item may continue. Invalid execution
or evidence input is unavailable, and an item's state grants no permission.

Completed Tasks stop automatic resume. Reconcile their recorded evidence and
reachable commit history with the integrator; never reopen or replay work because
a packet still names it. A live-state mismatch requires a new projection from the
reconciled Task, not an edit to the old packet's hashes.

Packets are ignored convenience projections, not a second progress store. A
`dispatch-subagent.sh` draft is non-resumable until this check has succeeded.
`collect-context.sh` produces diagnostics only; it establishes no Task
assignment, baseline or permission to resume.

#### References

Read the current Task and its authority paths, the receiving role,
[Approval Boundaries](../../docs/00.workspace/04.quality/0001-approval-boundaries.md),
[Memory and Context](../governance/memory-and-context.md) and
[Data Handling](../../docs/00.workspace/04.quality/0002-data-handling.md). Treat the sender's summary and
attestations as claims to verify. No provider memory or private conversation
store supplies missing fields.

#### Failure Behavior

- Stop affected writes when identity, HEAD, Task assignment, approval scope or
  a selected input, changed-file or fact hash is stale. Preserve partial
  work and return the conflict to the integrator without overwriting another
  writer.
- Missing mandatory fields, failed verification and not-run checks remain
  explicit. A packet cannot turn incomplete acceptance into a pass.
- Refuse overlapping named local writers. The checker sees only assignments
  supplied to it; unlisted workers and remote machines require coordination.
- Refuse persistence or transfer without a sender redaction attestation. Never
  carry credentials, private provider stores, authentication state or sensitive
  logs; scanners and hashes do not establish absence of all secrets.
- A missing tool, unreadable source or technical IO failure preserves the
  failure and partial result. Retry only after the cause changes, inside the
  current approved scope and actual resource and cancellation conditions; do not
  silently regenerate state.
- Refuse a selected fact that is expired, unreviewed, source-changed,
  invalidated or erased. External invalidation, claim truth and sensitivity
  still require owner review beyond the local record check.

#### Related Documents

- [Prompt Contracts Index](./README.md)
- [Memory and Context](../governance/memory-and-context.md)
- [Spec-Driven SDLC](../skills/spec-driven-sdlc/SKILL.md)
- [Approval Boundaries](../../docs/00.workspace/04.quality/0001-approval-boundaries.md)
- [Provider Support Matrix](../governance/provider-support.md)
- [Scoped Task Contract](./scoped-task.md)
