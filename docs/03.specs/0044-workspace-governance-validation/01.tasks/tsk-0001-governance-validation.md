---
title: "Workspace Governance and Cross-Platform Validation"
version: "0.1.8"
type: "sdlc/task"
status: "in-progress"
owner: "Governance Architect"
updated: "2026-12-10"
layer: "specs"
artifact_id: "SPEC-0044-TSK-0001"
parent_ids: ["SPEC-0044-PLAN-0001"]
initial_authorization: "SPEC-0044-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Workspace Governance and Cross-Platform Validation

## 문서 개요

### 목적과 독자

Record the workspace audit, repairs, evidence and remaining work for maintainers.

### 책임과 적용 범위

The Task owns execution, blockers, review and acceptance for the parent Plan.

## 내용 계약

### 입력과 전제

The project owner requested the bounded audit and corrective work, approved the
implementation plan, and requested commit, PR, merge, main synchronization and
cleanup after completion. Windows ordinary validation is required; Windows
isolation must report unavailable until an equivalent boundary is verified.
Do not publish a release, read credentials or include existing unrelated work.

### 본문과 규칙

#### Scope

##### Objective and Parent

Execute WU1, WU2 and WU3 of [SPEC-0044-PLAN-0001](../plan.md).

##### Inputs and Authority

###### Ownership

Governance Architect owns integration; Platform Engineer owns validation changes.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/quality-standards.md) |
| Review risk | high | Release publication and execution boundaries |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0044 | draft->approved | Project owner requested the bounded audit and approved the implementation plan | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0044-workspace-governance-validation/01.tasks/tsk-0001-governance-validation.md |
| SPEC-0044-PLAN-0001 | draft->approved | Project owner approved execution of the stated plan | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0044-workspace-governance-validation/01.tasks/tsk-0001-governance-validation.md |
| SPEC-0044-TSK-0001 | draft->ready->in-progress | Project owner instructed continued execution and delivery after checks | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0044-workspace-governance-validation/01.tasks/tsk-0001-governance-validation.md |

#### Execution Log

##### Work Performed

A separate preliminary review of PR #5 head `887ab22` found a Windows
installation recovery defect. In a temporary synthetic workspace, the reviewer
replaced only the venv subprocess with a controlled child, killed the
installer, restored the previous venv through `_recover`, and observed the
surviving child write into the restored path (EVD-0155). This reproduction
called `_install` directly; it did not independently exercise lock reacquisition.
The reviewer used no production venv, credentials or service. The prior native
full test discovery remains incomplete. The review environment did not prove
an OS-enforced read-only boundary, so this is a blocking preliminary finding,
not the required independent review PASS or human acceptance.

The subsequent local fix launches Windows environment creation, installation,
and tool probes in a Job. A regression test kills the installer, waits for its
child to exit and verifies recovery of the previous environment. The Windows
setup test module ran 68 tests with 19 platform skips and no failures. A native
temporary-workspace install, update and removal with locked packages passed.
These observations do not settle termination inside CreateProcessW or replace
the final independent high-risk review.
Native full discovery was interrupted after early failures in an isolated clone
(EVD-0157). A fail-fast rerun identified the first failing application verifier
test (EVD-0158). Its synthetic child launched the Windows WSL `bash.exe` and
received `Bash/E_ACCESSDENIED` as UTF-16 output; the test's text capture then
failed decoding it. This does not establish whether later tests pass. The
clone used only this change's files, not the unrelated consumer Task.
An experimental test-only change selected Git Bash by absolute path. The
module still failed five of eight tests: the sandbox could not execute the
WindowsApps `python3` alias in synthetic fixtures, and one workflow-condition
assertion differed from the workflow (EVD-0159). The experimental change was
removed; these separate failures need resolution before full native discovery.
Subsequently, the two affected test modules were changed to resolve Bash from
PATH explicitly. The application verifier fixtures also supply a Windows
Python shim, and their workflow assertion checks the current coverage condition
and failure-propagating aggregate. The modules passed on Windows and Linux
(EVD-0160; EVD-0161; EVD-0162). Full Windows discovery remains separate.
The next isolated discovery reached 52 tests and failed in another synthetic
fixture where the WindowsApps Python alias could not be executed; two rsync
cases were skipped (EVD-0163). After adding a fixture-local Python shim, the
three related hosted JavaScript execution tests passed on Windows (EVD-0164).
The same three tests passed on Linux (EVD-0165). Ruff formatting passed for
the three touched test modules, while an explicit broad `ruff check` reported
existing issues elsewhere in those modules (EVD-0166); that run was not a pass.
Another isolated discovery reached 56 tests, with two rsync skips, before a
separate WindowsApps alias failure (EVD-0167). Its two focused fixture cases
passed on both Windows and Linux after correction (EVD-0168; EVD-0169).
A wider security fixture run subsequently failed on another Python alias
(EVD-0170); two targeted cases passed after fixture correction on Windows and
Linux (EVD-0171; EVD-0172). A subsequent complete Windows class run passed all
13 tests (EVD-0173).
A separate preliminary reviewer identified a remaining failure path: if Job
process registration or termination confirmation fails, closing the Job may
terminate children asynchronously while installation cleanup proceeds. The
existing normal-path recovery test does not resolve that observation; failure
reproduction, safe recovery and final independent review remain open.
The reviewer also noted that a new installer can acquire the lock and recover
immediately after the previous installer is killed, before asynchronous Job
termination is confirmed. A prior test waits for the child first and therefore
does not establish safety at this boundary. A durable fail-closed recovery
protocol and tests for supervisor and installer interruption need design.
PR #5 was merged at `aa343bf`. The follow-up begins there and addresses the
Windows recovery findings. Before each child can modify the staged environment,
installation creates `windows-install.pending` in the owned toolset directory.
It removes the marker after the Job wrapper returns. An interruption or failed
confirmation leaves the marker, partial venv and previous backup in place.
Recovery and removal then stop with `ENV_RECOVERY_REQUIRED`. The Windows
restart route in Environment Readiness lets the operator clear the marker
after the old processes are gone. The original implementation did not block
immediate retry or preserve the backup on monitor failure. The two regression
tests reproduced these errors and now pass on Windows (EVD-0174; EVD-0175).
The test for abrupt exit observes the real child handle after the immediate
retry was rejected. Termination inside CreateProcessW remains unobserved.

Restricted independent review also found unguarded preflight and status
probes, a second probe pass after backup deletion, and interruption between
marker deletion and directory removal. Windows inspection without the
installation lock now uses metadata. The installer guards its preflight and
validates the replacement before backup deletion, then returns those results.
Rollback detaches the owned directory from the live path before removing its
marker. An ordinary failed removal restores the detached directory if its
marker still proves ownership. An interruption cannot leave an unmarked
directory at the live path through this deletion sequence.
The final recovery check found that partial removal could return an incomplete
venv to its live path with its ownership marker intact. Windows recovery now
retains every owned backup until guarded validation of the live replacement
succeeds. A Windows regression verifies that retry preserves the previous
backup after a partial removal (EVD-0179). Before deleting files, Windows
clears the detached directory's completion hash while retaining its owner.
Retry can then restore a surviving backup even if the remaining tool probes
would have passed. Job confirmation errors propagate as an OS error with
an explicit, redacted validation diagnostic (EVD-0180).
The restricted follow-up review found a similar failure during backup cleanup.
Windows now renames a backup out of the recovery namespace before deleting its
contents. Applied removal retries owned remnants when the live venv is absent.
An ownership receipt survives the inner marker and is cleared after the retired
directory is gone. A receipt alone permits retrying only empty-directory removal.
The targeted Windows tests exercised update cleanup, partial backup deletion
and retry after the inner ownership marker was removed (EVD-0181; EVD-0182).
Independent review passed for implementation patch SHA-256
`a999ad90005685544664a2a3d2a53471359ec0eee82a64a7880848c8fad36733`.
The reviewer directly observed source write denial, protected sibling read
denial, and writable scratch (EVD-0183). Subsequent Task edits record the
review and exact test commands. Linux affected tests and Windows installation,
update and repeated removal with actual pinned wheels passed (EVD-0184;
EVD-0185).
Windows lock and Job tests passed with one platform skip (EVD-0176).
The Linux affected-module run passed with Windows and host-specific skips
(EVD-0177). The normal Windows install, update and removal ran against actual
locked packages in a temporary workspace (EVD-0178).

The old Windows `taskkill` branch and its two dedicated tests were removed.
Its only callers, `profiles._run_command` and `plan_contract._run_installer`,
return through the Job wrapper on Windows. POSIX retains process-group
cleanup. The Job tests retain cancellation, descendant and grandchild exit,
and failure to terminate as the Windows verification route.

The root router now refers to the SDLC's proportional work records instead of
requiring a Spec Task for every change. The project map and scripts guide name
the actual Obsidian plugin rather than presenting a generic template as the
active product. Protected actions retain their existing approval requirements.
EVD-0105 was interrupted during doc-readiness after document contracts and
workspace paths passed; it is not a completed aggregate or a Windows-native run.
The later Windows-native run EVD-0107 completed with exit 0 but reported
markdownlint-cli2 unavailable and template-distribution not applicable; neither
is a passed check. EVD-0106 exercises two process cleanup scenarios but does
not prove race-free initial assignment or completion of every descendant.
The Windows launcher now supplies the Job through the process-creation
attribute list, before the initial thread executes. EVD-0108 failed before that
path existed; EVD-0110 covers initial membership and selected integration cases.
The full profile test run EVD-0109 reproduced an unsignaled descendant after
return. Job termination alone is not a completion barrier. A later monitor
retains process handles, waits for them, and compares their count against Job
lifetime accounting; missing notifications or handles fail closed. EVD-0114
covers an injected missing notification and a child/grandchild tree on Windows.
An accounting-only attempt was removed after it rejected normal Python
virtual-environment launcher processes. The monitor still needs high-risk review;
notification loss or a process that exits before its handle can be opened can
make a legitimate validation fail rather than report unverified cleanup.
The active agent, knowledge and Claude indexes now identify Vault Related Notes;
the workspace project index names its actual glossary. The user-requested local
`.hermes` directory was removed. A direct Windows invocation of `runtime.py
skill-quality` without UTF-8 mode failed to encode its status symbols; the
status output was changed to ASCII and EVD-0138 repeats the direct check under
the default code page. This observation does not cover other entry points.
EVD-0118 failed because a temporary Markdown tool directory was discovered as
application packages; after relocating it under the existing excluded
`node_modules` directory, EVD-0119 passed all applicable checks and marked the
template-only distribution check not applicable. The temporary tool was then
removed; these observations precede the evidence entries.
The direct Windows changed-profile check then exposed cp949 output failures in
Python validation leaves. A regression test reproduced the failure with UTF-8
mode disabled; Windows Python leaves now explicitly start in UTF-8 mode.
The PR template and metadata check were aligned with the solo-owner review and
human authorization policy. EVD-0127 and EVD-0128 show that the full CI boundary
test module still fails on Windows under both default and explicit Git Bash
environments; the Linux run and targeted PR template test pass. Some Windows
failures involve shell path translation and subprocess output decoding. This is
the historical failure, not a passing Windows test suite. The test harness was
then corrected to select Git Bash and compare its path format. EVD-0131 passes
the Windows cases under PYTHONUTF8=1 and LC_ALL=C, except two rsync-dependent
template-release tests. POSIX mode-000 denial is separately skipped on Windows;
EVD-0133 verifies that the skipped subcase is reported explicitly. These skips
are not passes. EVD-0132 passes all 50 cases on Linux.

The current worktree contains corrections to agent descriptions, Git and CI
policy, plugin release checks, Windows UTF-8 and platform diagnostics, locks,
stack discovery and associated tests. The existing SPEC-0043 Task edits predate
this work and are not part of this Task.
The Windows read-denial fixture now uses a data-read ACL denial and restores it;
the first broader ACL attempt failed during restoration (EVD-0139), while the
narrowed fixture completed successfully (EVD-0140). Both rsync-dependent release
tests were run with temporary, hash-verified native Windows MSYS2 binaries;
the 50-case Windows CI boundary module passed (EVD-0142). The creator-death
test EVD-0143 terminates the creator immediately after CreateProcessW succeeds,
before the launcher returns, and waits on the transferred child handle. It does
not prove behavior if the creator dies inside the operating-system call.
The unused per-process kill wrapper and its unused Win32 binding were removed;
job termination remains the active cleanup path.
Direct Windows container and design checks now use ASCII status markers; a
synthetic cp949 fixture reproduces and verifies their repair. The release tests
skip a missing rsync only in a derived workspace; template maintenance still
executes and fails without its prerequisite. The test identity fixture and
Windows inventory path diagnostic were corrected after observed failures.
The GitHub rulesets endpoint returned an empty list; this does not establish
whether any other tag protection mechanism applies. No independent reviewer or
human sole-owner review has been recorded for the current PR.
The release publication sequence was exercised with a synthetic GitHub CLI:
simulating a tag move at publication after the last tag read still reached the
publish command (EVD-0153). No live release or tag was changed. The current
Windows host exposes no Windows Sandbox command; Podman could not determine its
home/configuration (EVD-0154). Neither observation establishes an isolated
Windows validation boundary. The host reports Windows 11 Home, an edition
Microsoft does not list as supporting Windows Sandbox; checking optional feature
state also required OS elevation. Resolving the tag race requires an enforceable
tag immutability boundary or an explicit change to publication behavior; the
creator's death inside CreateProcessW remains an unverified API-contract case.
On 2026-12-10 the two Windows creator-death and descendant-termination tests
passed again; neither injects death inside the native call. Microsoft's public
AppContainer documentation describes a native Windows process, file and network
isolation candidate, but its integration with this validation tool, least-access
ACLs, network denial, child lifetime and cleanup have not been implemented or
verified. Retain the existing explicit Windows isolation-unavailable failure and
Linux sandbox; do not substitute an ordinary Job Object for isolation. The owner
selected a tag update/deletion restriction. GitHub CLI reported no authenticated
host at that earlier check, and the GitHub connector has no ruleset mutation
operation. The subsequent authenticated CLI result is recorded below. The PR currently reports ready for review,
although its description and this Task still record unresolved high-risk review
and boundary work.
On the owner's instruction, Windows isolated execution is excluded from the
workspace feature scope; ordinary Windows validation and toolset management
remain available. Linux isolation stays supported, and Windows calls to its
commands fail explicitly. GitHub ruleset 29191819 was created active for
`refs/tags/[0-9]*`, with update and deletion restrictions and no bypass
actors. Its configuration was read back successfully. A per-tag rules endpoint returned HTTP 404. A non-release synthetic numeric
tag confirmed both forced update and deletion were rejected with HTTP 422
repository rule violations. The probe alone was temporarily excluded for
cleanup, then deleted; the restored active rule was read back with no
exclusions or bypass actors. The existing release tag was not changed.
Administrators can still change repository rules. Windows validation-env tests
ran 65 cases successfully with 19 platform skips; script inventory, runtime
contracts and Ruff formatting passed. The fast profile returned zero but
reported four unavailable tools (Markdown, YAML and shell linters and Ruff in
its Git Bash PATH), so those leaves did not pass. Native full unittest
collection produced CP949 decoding errors and other failures before it was
interrupted; it is not a completed or passing suite. Document-contract and
lifecycle checks passed in the fast profile. The Windows native creation-call
interruption case and actual high-risk review remain unresolved.
The toolset check now compares installed core tool versions with the lock; a
preliminary release review also led to remote tag checks and draft asset byte
comparison. The full run that observed the unbumped Stage 03 index and a format
defect used changing inputs and is retained as a failure, not final evidence.

Windows Python 3.12 tools were manually installed in `.workspace-env/venv`;
the tool manager currently reports this environment as foreign. ShellCheck and
Markdown tooling were installed separately under `.workspace-env`. Do not
claim that the Windows tool manager installed, owns or can recover this venv.

##### Blockers and Decisions

Windows native toolset install, update and removal now use a protected
user-only ACL and have been exercised in a temporary workspace with the actual
locked packages. The existing unowned workspace venv remains foreign. Windows
isolation is unavailable; the selected plan permits that boundary to remain
unavailable. Final-input cross-platform checks and independent review remain open.
A preliminary read-only review found that stopping a live Windows parent with
`taskkill /T` does not prove cleanup if the parent has already exited. The
candidate now launches validators under a Windows Job Object before the target
command starts. Synthetic tests cover a parent exiting first, a killed runner,
and failure to establish the boundary. A further synthetic review reproduced a
helper remaining alive when the runner dies after the helper opens the Job but
before it joins. The target command does not start before the join, but this
helper-lifetime gap remains open. Windows venv launchers and their actual Python
processes can have different PIDs, and Job termination is asynchronous. A
preliminary synthetic review observed a descendant still alive at return in
four of five trials; final tests must observe the relevant process handles and
the implementation must not report cleanup complete before it is confirmed.
Creation-time Job assignment using `PROC_THREAD_ATTRIBUTE_JOB_LIST` is a
candidate for removing the helper-assignment gap; it requires supported Windows
APIs, restricted handle inheritance and separate observation of interruption
during process creation. This was the state when the candidate was proposed;
creation-time assignment was subsequently implemented and exercised, while
termination inside CreateProcessW itself remains unverified.
Final high-risk review is required: either independent review or an actual
direct sole-owner review under Quality Standards. Neither is claimed here.
An injected shell metacharacter in a synthetic Windows batch argument executed
before the fix. The runner now rejects unsafe batch arguments before launch;
ordinary arguments and direct executable input remain separately tested.
An independent follow-up review invocation failed because its content was
flagged as a possible cybersecurity risk; it returned no review verdict.
The review also found that checking release asset names alone was insufficient;
the candidate now downloads and compares the asset bytes, pending final review.
The candidate rechecks the remote tag before creating and publishing the draft;
these separate checks are not atomic with publication. Server-side tag protection
and a fixed-candidate hosted observation have not been verified. The GitHub
repository rulesets endpoint returned an empty list; the `main` branch protection
endpoint returned HTTP 403 for the connected GitHub integration. These
observations do not establish the absence of another protection mechanism.
The preliminary review had neither a fixed candidate nor an observed restricted
parent and is not final approval. High-risk review, final-input verification,
hosted PR checks and delivery remain open. Git rollback
is a new revert commit or PR.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU2 | automated | Windows worktree before this Task record | Python 3.12 and workspace tools | `bash scripts/ws.sh validate` | 1 | FAIL | Work Performed | true | none |
| EVD-0002 | AC-0002 | WU2 | automated | Windows worktree before later policy and Task changes | Node 26 | `npm test` | 0 | PASS | Work Performed | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | plugin release step before this Task record | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_plugin_release` | 0 | PASS | Work Performed | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | new package before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/documents.py contracts --mode all` | 0 | PASS | Work Performed | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | new package before this evidence entry | Windows Python 3.12 with UTF-8 mode | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/documents.py lifecycle` | 0 | PASS | Work Performed | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | current package before this evidence entry | Windows Python 3.12 with UTF-8 mode | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/readiness.py doc-readiness` | 0 | PASS | Work Performed | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | CI and plugin release worktree before this evidence entry | Linux Python 3.12 | `python3 -B -m unittest tests.template_contract.delivery.test_ci_boundaries tests.template_contract.delivery.test_ci_quality_declarations tests.template_contract.delivery.test_plugin_release` | 0 | PASS | Work Performed | true | none |
| EVD-0008 | AC-0002 | WU2 | automated | execution resources worktree before this evidence entry | Linux Python 3.12 | `python3 -B -m unittest tests.template_contract.runtime.test_execution_resources` | 0 | PASS | Work Performed | true | none |
| EVD-0009 | AC-0002 | WU2 | automated | release and process cleanup worktree before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_plugin_release tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_cancellation_stops_descendant_process tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_process_tree_cleanup_failure_is_reported` | 0 | PASS | Work Performed | true | none |
| EVD-0010 | AC-0002 | WU2 | automated | release and process cleanup worktree before this evidence entry | Linux Python 3.12 | `python3 -B -m unittest tests.template_contract.delivery.test_plugin_release tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_direct_command_sigterm_cleans_descendants_and_reports_cancelled` | 0 | PASS | Work Performed | true | none |
| EVD-0011 | AC-0001 | WU1 | automated | release and tool version worktree before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests tests.template_contract.delivery.test_plugin_release tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_cancellation_stops_descendant_process tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_process_tree_cleanup_failure_is_reported` | 0 | PASS | Work Performed | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | release and tool version worktree before this evidence entry | Linux Python 3.12 | `python3 -B -m unittest tests.template_contract.delivery.test_plugin_release tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | none |
| EVD-0013 | AC-0001 | WU1 | automated | versioned index before this evidence entry | Windows Python 3.12 with UTF-8 mode | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/transitions.py` | 0 | PASS | Work Performed | true | none |
| EVD-0014 | AC-0002 | WU2 | automated | tool and release worktree before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests tests.template_contract.delivery.test_plugin_release tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_cancellation_stops_descendant_process tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_process_tree_cleanup_failure_is_reported` | 0 | PASS | Work Performed | true | none |
| EVD-0015 | AC-0002 | WU2 | automated | tool and release worktree before this evidence entry | Linux Python 3.12 | `python3 -B -m unittest tests.template_contract.delivery.test_plugin_release tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | none |
| EVD-0016 | AC-0002 | WU2 | automated | Windows taskkill candidate before Job Object implementation | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_exited_parent_cannot_leave_descendant` | 1 | FAIL | Work Performed | true | none |
| EVD-0017 | AC-0002 | WU2 | automated | Job Object candidate before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_refuses_to_launch_when_assignment_fails tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_refuses_to_launch_when_limit_setup_fails tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_exited_parent_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_killed_runner_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_cancellation_stops_descendant_process tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_process_tree_cleanup_failure_is_reported` | 0 | PASS | Work Performed | true | EVD-0016 |
| EVD-0018 | AC-0002 | WU2 | automated | profile and PR plan candidate before this evidence entry | Linux Python 3.12 | `python3 -B -m unittest tests.template_contract.profiles.test_profile_execution tests.template_contract.profiles.test_pr_plan_contract` | 0 | PASS | Work Performed | true | none |
| EVD-0019 | AC-0002 | WU2 | automated | Windows Job Object candidate before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_pr_plan_contract.PrPlanContractTests.test_windows_installer_timeout_is_propagated` | 0 | PASS | Work Performed | true | none |
| EVD-0020 | AC-0002 | WU2 | review | Windows Job Object candidate before this evidence entry | preliminary independent reviewer; write denial not observed | review | n/a | FAIL | Blockers and Decisions | true | none |
| EVD-0021 | AC-0002 | WU2 | review | helper-assignment candidate before this evidence entry | preliminary independent reviewer; synthetic process handles; write denial not observed | review | n/a | FAIL | Blockers and Decisions | true | none |
| EVD-0022 | AC-0002 | WU2 | review | Job close candidate before this evidence entry | preliminary independent reviewer; synthetic descendant handles; write denial not observed | review | n/a | FAIL | Blockers and Decisions | true | none |
| EVD-0023 | AC-0002 | WU2 | automated | Windows batch execution before argument validation | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_argument_does_not_execute_shell_metacharacters` | 1 | FAIL | Work Performed | true | none |
| EVD-0024 | AC-0002 | WU2 | automated | Windows batch validation candidate before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_argument_does_not_execute_shell_metacharacters tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_accepts_safe_arguments tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_preserves_input_arguments_and_exit_status` | 0 | PASS | Work Performed | true | EVD-0023 |
| EVD-0025 | AC-0002 | WU2 | automated | Markdown batch bypass and executable path before correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_markdown_batch_does_not_execute_filename tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_accepts_parentheses_in_spaced_executable_path` | 1 | FAIL | Work Performed | true | none |
| EVD-0026 | AC-0002 | WU2 | automated | corrected Markdown batch candidate before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_markdown_batch_does_not_execute_filename tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_markdown_batch_accepts_safe_path tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_accepts_parentheses_in_spaced_executable_path tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_argument_does_not_execute_shell_metacharacters tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_batch_accepts_safe_arguments` | 0 | PASS | Work Performed | true | EVD-0025 |
| EVD-0027 | AC-0002 | WU2 | automated | Windows profile suite before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 1 | FAIL | Work Performed | true | none |
| EVD-0028 | AC-0002 | WU2 | automated | Job termination candidate with immediate descendant handle check | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_exited_parent_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_killed_runner_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_preserves_input_arguments_and_exit_status tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_termination_failure_is_not_reported_as_success` | 1 | FAIL | Work Performed | true | none |
| EVD-0029 | AC-0002 | WU2 | automated | Windows profile suite after platform test and diagnostic corrections | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 1 | FAIL | Work Performed | true | none |
| EVD-0030 | AC-0002 | WU2 | automated | Windows launch diagnostic and working directory corrections | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_redacts_launch_failure tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_full_profile_aggregates_a_real_process_launch_failure tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_member_subprocess_is_root_anchored_from_non_repository_cwd` | 0 | PASS | Work Performed | true | none |
| EVD-0031 | AC-0002 | WU2 | automated | Windows worktree before this evidence entry | Git Bash, workspace Python and Node tools | `bash scripts/ws.sh validate` | 0 | PASS | Work Performed | true | none |
| EVD-0032 | AC-0002 | WU2 | automated | Windows tool management tests before direct-entry guards | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env` | 1 | FAIL | Work Performed | true | none |
| EVD-0033 | AC-0002 | WU2 | automated | direct Windows apply before guards | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_direct_apply_is_rejected_before_mutation` | 1 | FAIL | Work Performed | true | none |
| EVD-0034 | AC-0002 | WU2 | automated | direct Windows isolation before guards | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_direct_isolation_is_rejected_before_mutation` | 1 | FAIL | Work Performed | true | none |
| EVD-0035 | AC-0002 | WU2 | automated | direct-entry guards before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | EVD-0033; EVD-0034 |
| EVD-0036 | AC-0002 | WU2 | automated | direct-entry guards before this evidence entry | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | none |
| EVD-0037 | AC-0002 | WU2 | automated | direct-entry guards before portable fixture correction | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0038 | AC-0002 | WU2 | automated | direct-entry guards before portable fixture correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env` | 1 | FAIL | Work Performed | true | none |
| EVD-0039 | AC-0002 | WU2 | automated | portable sandbox shape fixture | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.SandboxShapeTests` | 0 | PASS | Work Performed | true | none |
| EVD-0040 | AC-0002 | WU2 | automated | portable sandbox shape fixture | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env.SandboxShapeTests` | 0 | PASS | Work Performed | true | none |
| EVD-0041 | AC-0002 | WU2 | automated | Git Bash Python wrapper before line-ending correction | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_portable_shell` | 1 | FAIL | Work Performed | true | none |
| EVD-0042 | AC-0002 | WU2 | automated | Git Bash Python wrapper after line-ending correction | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_portable_shell` | 0 | PASS | Work Performed | true | EVD-0041 |
| EVD-0043 | AC-0002 | WU2 | automated | Windows interpreter and diagnostic checks before correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_venv_python_uses_platform_layout tests.template_contract.setup.test_validation_env.LockTests.test_windows_base_interpreter_is_usable tests.template_contract.setup.test_validation_env.LockTests.test_windows_doctor_and_unavailable_isolation` | 1 | FAIL | Work Performed | true | none |
| EVD-0044 | AC-0002 | WU2 | automated | Windows interpreter and diagnostic correction before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | EVD-0043 |
| EVD-0045 | AC-0002 | WU2 | automated | interpreter and diagnostic correction before this evidence entry | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0046 | AC-0002 | WU2 | automated | toolset state before full pinned dependency check | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_toolset_rejects_transitive_dependency_drift` | 1 | FAIL | Work Performed | true | none |
| EVD-0047 | AC-0002 | WU2 | automated | full pinned dependency check before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | EVD-0046 |
| EVD-0048 | AC-0002 | WU2 | automated | full pinned dependency check before real-venv test addition | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0049 | AC-0002 | WU2 | automated | actual temporary venv before format-only test change | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_installed_pins_check_detects_missing_and_mismatched_packages` | 0 | PASS | Work Performed | true | none |
| EVD-0050 | AC-0002 | WU2 | automated | actual temporary venv before format-only test change | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_installed_pins_check_detects_missing_and_mismatched_packages` | 0 | PASS | Work Performed | true | none |
| EVD-0051 | AC-0002 | WU2 | automated | lock parser before strict format validation | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_lock_parser_rejects_unknown_and_duplicate_requirements` | 1 | FAIL | Work Performed | true | none |
| EVD-0052 | AC-0002 | WU2 | automated | system-site package probe before correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_installed_pins_ignore_system_site_packages` | 1 | FAIL | Work Performed | true | none |
| EVD-0053 | AC-0002 | WU2 | automated | strict lock and local metadata checks before format-only test change | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | EVD-0051; EVD-0052 |
| EVD-0054 | AC-0002 | WU2 | automated | strict lock and local metadata checks before format-only test change | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | none |
| EVD-0055 | AC-0002 | WU2 | automated | Windows byte-range lock before shared lock correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_shared_locks_coexist_and_exclude_a_writer` | 1 | FAIL | Work Performed | true | none |
| EVD-0056 | AC-0002 | WU2 | automated | Windows byte-range lock after shared lock correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | EVD-0055 |
| EVD-0057 | AC-0002 | WU2 | automated | lock correction before this evidence entry | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | none |
| EVD-0058 | AC-0002 | WU2 | automated | Windows resource operations before platform boundary | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.runtime.test_execution_resources.WindowsRuntimeBoundaryTests` | 1 | FAIL | Work Performed | true | none |
| EVD-0059 | AC-0002 | WU2 | automated | dispatcher before resource platform preflight | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.runtime.test_parallel_dispatch.PlanBudgetTests.test_unavailable_resource_runtime_creates_no_dispatch_state` | 1 | FAIL | Work Performed | true | none |
| EVD-0060 | AC-0002 | WU2 | automated | resource platform preflight before format-only test change | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.runtime.test_execution_resources.WindowsRuntimeBoundaryTests tests.template_contract.runtime.test_parallel_dispatch.PlanBudgetTests` | 0 | PASS | Work Performed | true | EVD-0058; EVD-0059 |
| EVD-0061 | AC-0002 | WU2 | automated | resource platform preflight before format-only test change | Linux Python 3 | `python3 -B -m unittest tests.template_contract.runtime.test_execution_resources tests.template_contract.runtime.test_parallel_dispatch.PlanBudgetTests` | 0 | PASS | Work Performed | true | none |
| EVD-0062 | AC-0002 | WU2 | automated | Windows POSIX helpers before platform boundary | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_posix_helpers_refuse_before_creating_state` | 1 | FAIL | Work Performed | true | none |
| EVD-0063 | AC-0002 | WU2 | automated | Windows POSIX helper boundary before format-only changes | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_posix_helpers_refuse_before_creating_state tests.template_contract.setup.test_validation_env.LockTests.test_windows_direct_apply_is_rejected_before_mutation tests.template_contract.setup.test_validation_env.LockTests.test_windows_direct_isolation_is_rejected_before_mutation` | 0 | PASS | Work Performed | true | EVD-0062 |
| EVD-0064 | AC-0002 | WU2 | automated | Windows POSIX helper boundary before format-only changes | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0065 | AC-0002 | WU2 | automated | candidate pinning job members before termination | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_exited_parent_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_killed_runner_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_preserves_input_arguments_and_exit_status tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_termination_failure_is_not_reported_as_success` | 1 | FAIL | Work Performed | true | none |
| EVD-0066 | AC-0002 | WU2 | automated | recovery before unmarked environment protection | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_recovery_preserves_unmarked_current_environment` | 1 | FAIL | Work Performed | true | none |
| EVD-0067 | AC-0002 | WU2 | automated | recovery protection before format-only test change | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_recovery_preserves_unmarked_current_environment tests.template_contract.setup.test_validation_env.LockTests.test_windows_direct_apply_is_rejected_before_mutation` | 0 | PASS | Work Performed | true | EVD-0066 |
| EVD-0068 | AC-0002 | WU2 | automated | recovery protection before format-only test change | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0069 | AC-0002 | WU2 | automated | installer pip invocation before isolated Python option | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_install_uses_venv_python_for_pip` | 1 | FAIL | Work Performed | true | none |
| EVD-0070 | AC-0002 | WU2 | automated | installer pip invocation after isolated Python option | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_install_uses_venv_python_for_pip tests.template_contract.setup.test_validation_env.LockTests.test_windows_direct_apply_is_rejected_before_mutation` | 0 | PASS | Work Performed | true | EVD-0069 |
| EVD-0071 | AC-0002 | WU2 | automated | failed offline install with a synthetic PYTHONPATH pip module | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env.ToolsetTests.test_a_failed_install_restores_the_previous_venv_and_pins_its_pip_call` | 0 | PASS | Work Performed | true | none |
| EVD-0072 | AC-0002 | WU2 | automated | isolated pip invocation in a temporary venv | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_venv_pip_ignores_pythonpath` | 0 | PASS | Work Performed | true | none |
| EVD-0073 | AC-0002 | WU2 | automated | stage publication before interrupted-rename correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_stop_during_stage_publication_restores_previous_venv` | 1 | FAIL | Work Performed | true | none |
| EVD-0074 | AC-0002 | WU2 | automated | stage recovery before format-only test change | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_reservation_timeout_is_reported_as_timeout tests.template_contract.setup.test_validation_env.LockTests.test_stop_during_stage_publication_restores_previous_venv tests.template_contract.setup.test_validation_env.LockTests.test_recovery_after_process_killed_before_stage_marker tests.template_contract.setup.test_validation_env.LockTests.test_recovery_after_process_killed_after_stage_published tests.template_contract.setup.test_validation_env.LockTests.test_recovery_keeps_backup_if_partial_cannot_be_removed` | 0 | PASS | Work Performed | true | EVD-0073 |
| EVD-0075 | AC-0002 | WU2 | automated | stage recovery before timeout classification correction | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 1 | FAIL | Work Performed | true | none |
| EVD-0076 | AC-0002 | WU2 | automated | stage recovery and timeout correction before format-only test change | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | EVD-0075 |
| EVD-0077 | AC-0002 | WU2 | automated | Windows private directory before ACL implementation | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_private_directory_has_user_only_acl tests.template_contract.setup.test_validation_env.LockTests.test_windows_existing_unprotected_directory_is_preserved` | 1 | FAIL | Work Performed | true | none |
| EVD-0078 | AC-0002 | WU2 | automated | Windows toolset management before implementation | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_windows_toolset_install_update_remove_with_mocked_pip` | 1 | FAIL | Work Performed | true | none |
| EVD-0079 | AC-0002 | WU2 | automated | Windows deletion before marker-last cleanup | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_failed_remove_preserves_ownership_marker` | 1 | FAIL | Work Performed | true | none |
| EVD-0080 | AC-0002 | WU2 | automated | Windows update before backup cleanup reporting | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_update_reports_incomplete_backup_cleanup` | 1 | FAIL | Work Performed | true | none |
| EVD-0081 | AC-0002 | WU2 | automated | Windows removal before stable lock correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_remove_keeps_stable_lock_path` | 1 | FAIL | Work Performed | true | none |
| EVD-0082 | AC-0002 | WU2 | automated | Windows temporary workspace with actual locked downloads | Windows Python 3.12 and PowerShell ACL | `.\.workspace-env\venv\Scripts\python.exe -B -` | 0 | PASS | Work Performed | true | EVD-0078 |
| EVD-0083 | AC-0002 | WU2 | automated | Windows toolset candidate before task evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | EVD-0077; EVD-0079; EVD-0080; EVD-0081 |
| EVD-0084 | AC-0002 | WU2 | automated | cross-platform toolset candidate before task evidence entry | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0085 | AC-0002 | WU2 | automated | temporary Git workspace using the actual Windows CLI and locked downloads | Windows Python 3.12 and PowerShell ACL | `.\.workspace-env\venv\Scripts\python.exe -B -` | 0 | PASS | Work Performed | true | none |
| EVD-0086 | AC-0002 | WU2 | automated | Windows full validation before helper consolidation | Git Bash and Windows workspace tools | `bash scripts/ws.sh validate` | 1 | FAIL | Work Performed | true | none |
| EVD-0087 | AC-0002 | WU2 | automated | helper consolidation before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/workspace.py script-inventory` | 0 | PASS | Work Performed | true | none |
| EVD-0088 | AC-0002 | WU2 | automated | helper consolidation before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env.LockTests` | 0 | PASS | Work Performed | true | none |
| EVD-0089 | AC-0002 | WU2 | automated | helper consolidation before this evidence entry | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | none |
| EVD-0090 | AC-0002 | WU2 | automated | final helper candidate in a temporary Git workspace with actual locked downloads | Windows Python 3.12 and PowerShell ACL | `.\.workspace-env\venv\Scripts\python.exe -B -` | 0 | PASS | Work Performed | true | none |
| EVD-0091 | AC-0002 | WU2 | automated | Windows worktree before this evidence entry | Git Bash and workspace tools | `bash scripts/ws.sh validate` | 0 | PASS | Work Performed | true | EVD-0086 |
| EVD-0092 | AC-0002 | WU2 | automated | Windows setup tests before platform fixture correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env` | 1 | FAIL | Work Performed | true | none |
| EVD-0093 | AC-0002 | WU2 | automated | portable setup fixtures and solo review rules before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.setup.test_validation_env tests.template_contract.lifecycle.test_review_risk` | 0 | PASS | Work Performed | true | none |
| EVD-0094 | AC-0002 | WU2 | automated | portable setup fixtures and solo review rules before this evidence entry | Linux Python 3 | `python3 -B -m unittest tests.template_contract.setup.test_validation_env tests.template_contract.lifecycle.test_review_risk` | 0 | PASS | Work Performed | true | none |
| EVD-0095 | AC-0001 | WU1 | automated | medium-risk author review before policy correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.lifecycle.test_review_risk.ReviewRiskTests.test_medium_accepts_an_explicit_author_review` | 1 | FAIL | Work Performed | true | none |
| EVD-0096 | AC-0001 | WU1 | automated | sole-owner high-risk review receipt before validator correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.lifecycle.test_review_risk.ReviewRiskTests.test_medium_accepts_an_explicit_author_review tests.template_contract.lifecycle.test_review_risk.ReviewRiskTests.test_high_accepts_only_complete_sole_owner_review_receipts` | 1 | FAIL | Work Performed | true | none |
| EVD-0097 | AC-0001 | WU1 | automated | solo review policy and validator before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.lifecycle.test_review_risk` | 0 | PASS | Work Performed | true | EVD-0095; EVD-0096 |
| EVD-0098 | AC-0002 | WU2 | automated | synthetic creation-time job assignment prototype | Windows Python 3.12 and CreateProcessW | `.\.workspace-env\venv\Scripts\python.exe -B -` | 0 | PASS | Work Performed | true | none |
| EVD-0099 | AC-0001 | WU1 | automated | policy versions before Git Workflow correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/transitions.py` | 1 | FAIL | Work Performed | true | none |
| EVD-0100 | AC-0001 | WU1 | automated | policy versions after Git Workflow correction and before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/transitions.py` | 0 | PASS | Work Performed | true | EVD-0099 |
| EVD-0101 | AC-0001 | WU1 | automated | solo review rules before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.lifecycle.test_review_risk tests.template_contract.lifecycle.test_generation_nine_completion tests.template_contract.lifecycle.test_generation_nine_results` | 0 | PASS | Work Performed | true | none |
| EVD-0102 | AC-0001 | WU1 | automated | router with an additional SDLC link | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/runtime.py doc-governance` | 1 | FAIL | Work Performed | true | none |
| EVD-0103 | AC-0001 | WU1 | automated | router with the link removed, before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/runtime.py doc-governance` | 0 | PASS | Work Performed | true | EVD-0102 |
| EVD-0104 | AC-0001 | WU1 | automated | updated product identity and router, before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/documents.py contracts --mode all` | 0 | PASS | Work Performed | true | none |
| EVD-0105 | AC-0002 | WU2 | automated | worktree before this evidence entry | WSL bash invoked from Windows | `bash scripts/ws.sh validate` | 1 | FAIL | Work Performed | true | none |
| EVD-0106 | AC-0002 | WU2 | automated | existing Windows process cleanup implementation before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_exited_parent_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_killed_runner_cannot_leave_descendant` | 0 | PASS | Work Performed | true | none |
| EVD-0107 | AC-0002 | WU2 | automated | worktree before this evidence entry | Windows Git Bash and workspace Python 3.12 | `bash scripts/ws.sh validate` | 0 | FAIL | Work Performed | true | none |
| EVD-0108 | AC-0002 | WU2 | automated | before creation-time Job launcher | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_assigns_process_before_its_first_instruction` | 1 | FAIL | Work Performed | true | none |
| EVD-0109 | AC-0002 | WU2 | automated | creation-time launcher before all-child completion fix | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 1 | FAIL | Work Performed | true | none |
| EVD-0110 | AC-0002 | WU2 | automated | creation-time launcher and selected process tests before later test refinement | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_assigns_process_before_its_first_instruction tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_preserves_input_arguments_and_exit_status tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_killed_runner_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_cancellation_stops_descendant_process tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_termination_failure_is_not_reported_as_success` | 0 | PASS | Work Performed | true | EVD-0108 |
| EVD-0111 | AC-0002 | WU2 | automated | creation-time launcher and strengthened membership test before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_assigns_process_before_its_first_instruction tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_preserves_input_arguments_and_exit_status tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_killed_runner_cannot_leave_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_cancellation_stops_descendant_process tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_termination_failure_is_not_reported_as_success` | 0 | PASS | Work Performed | true | none |
| EVD-0112 | AC-0002 | WU2 | automated | creation-time launcher before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0113 | AC-0002 | WU2 | automated | before completion monitor | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_rejects_unobserved_descendant` | 1 | FAIL | Work Performed | true | none |
| EVD-0114 | AC-0002 | WU2 | automated | completion monitor before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | EVD-0109; EVD-0113 |
| EVD-0115 | AC-0002 | WU2 | automated | completion monitor before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0116 | AC-0002 | WU2 | automated | Windows worktree while monitor exception handling was edited, before this evidence entry | Windows Git Bash and workspace Python 3.12 | `bash scripts/ws.sh validate` | 0 | FAIL | Work Performed | true | none |
| EVD-0117 | AC-0002 | WU2 | automated | completion monitor after final error recheck, before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0118 | AC-0002 | WU2 | automated | temporary lint tool in workspace root before this evidence entry | Windows Git Bash, Python 3.12 and markdownlint-cli2 0.23.0 | `bash scripts/ws.sh validate` | 1 | FAIL | Work Performed | true | none |
| EVD-0119 | AC-0002 | WU2 | automated | temporary lint tool under excluded node_modules before this evidence entry | Windows Git Bash, Python 3.12 and markdownlint-cli2 0.23.0 | `bash scripts/ws.sh validate` | 0 | PASS | Work Performed | true | EVD-0118 |
| EVD-0120 | AC-0002 | WU2 | automated | staged candidate before UTF-8 correction | Windows Python 3.12 and repository validation tools | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/cli.py --profile changed --base HEAD --stage commit` | 1 | FAIL | Work Performed | true | none |
| EVD-0121 | AC-0002 | WU2 | automated | Python leaf with UTF-8 disabled before correction | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_python_leaf_outputs_unicode_with_utf8_disabled_in_parent` | 1 | FAIL | Work Performed | true | none |
| EVD-0122 | AC-0002 | WU2 | automated | Python leaf after UTF-8 correction before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_python_leaf_outputs_unicode_with_utf8_disabled_in_parent` | 0 | PASS | Work Performed | true | EVD-0121 |
| EVD-0123 | AC-0002 | WU2 | automated | staged candidate after UTF-8 correction before this evidence entry | Windows Python 3.12 with PYTHONUTF8=0 and repository validation tools | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/cli.py --profile changed --base HEAD --stage commit` | 0 | PASS | Work Performed | true | EVD-0120 |
| EVD-0124 | AC-0002 | WU2 | automated | UTF-8 correction and updated process tests before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0125 | AC-0002 | WU2 | automated | UTF-8 correction and updated process tests before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0126 | AC-0001 | WU1 | automated | old solo maintainer PR template wording | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries.CiBoundaryTests.test_pr_template_allows_authorized_solo_maintainer` | 1 | FAIL | Work Performed | true | none |
| EVD-0127 | AC-0002 | WU2 | automated | CI boundary module with default Windows command path | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries` | 1 | FAIL | Work Performed | true | none |
| EVD-0128 | AC-0002 | WU2 | automated | CI boundary module with Git Bash on PATH and PYTHONUTF8=1 | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries` | 1 | FAIL | Work Performed | true | none |
| EVD-0129 | AC-0001 | WU1 | automated | updated PR template and metadata guard before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries.CiBoundaryTests.test_pr_template_allows_authorized_solo_maintainer` | 0 | PASS | Work Performed | true | EVD-0126 |
| EVD-0130 | AC-0001 | WU1 | automated | updated PR template and metadata guard before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.delivery.test_ci_boundaries` | 0 | PASS | Work Performed | true | none |
| EVD-0131 | AC-0002 | WU2 | automated | CI boundary tests after Git Bash and fixture portability corrections, before explicit subcase skip | Windows Python 3.12, Git Bash, PYTHONUTF8=1 and LC_ALL=C | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries` | 0 | PASS | Work Performed | true | EVD-0127; EVD-0128 |
| EVD-0132 | AC-0002 | WU2 | automated | CI boundary tests after Git Bash and fixture portability corrections, before explicit subcase skip | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.delivery.test_ci_boundaries` | 0 | PASS | Work Performed | true | none |
| EVD-0133 | AC-0002 | WU2 | automated | explicit Windows POSIX permission subcase skip before this evidence entry | Windows Python 3.12, Git Bash, PYTHONUTF8=1 and LC_ALL=C | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_separates_match_clean_and_scan_error` | 0 | PASS | Work Performed | true | none |
| EVD-0134 | AC-0001 | WU1 | automated | staged follow-up Task before its version increment | Windows Python 3.12 and repository validation tools | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/cli.py --profile changed --base HEAD --stage commit` | 1 | FAIL | Work Performed | true | none |
| EVD-0135 | AC-0001 | WU1 | automated | updated agent and provider identity before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/documents.py contracts --mode all` | 0 | PASS | Work Performed | true | none |
| EVD-0136 | AC-0001 | WU1 | automated | updated agent and provider identity with the default Windows code page | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/runtime.py skill-quality` | 1 | FAIL | Work Performed | true | none |
| EVD-0137 | AC-0001 | WU1 | automated | updated agent and provider identity in UTF-8 mode before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -X utf8 -B scripts/validation/runtime.py skill-quality` | 0 | PASS | Work Performed | true | none |
| EVD-0138 | AC-0001 | WU1 | automated | ASCII agent quality status output before this evidence entry | Windows Python 3.12 with PYTHONUTF8=0 | `.\.workspace-env\venv\Scripts\python.exe -B scripts/validation/runtime.py skill-quality` | 0 | PASS | Work Performed | true | EVD-0136 |
| EVD-0139 | AC-0002 | WU2 | automated | broad Windows read-deny ACL fixture | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_separates_match_clean_and_scan_error` | 1 | FAIL | Work Performed | true | none |
| EVD-0140 | AC-0002 | WU2 | automated | narrowed Windows data-read deny ACL fixture before this evidence entry | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_separates_match_clean_and_scan_error` | 0 | PASS | Work Performed | true | EVD-0139 |
| EVD-0141 | AC-0002 | WU2 | automated | isolated Windows rsync 3.5.2 and release fixtures before this evidence entry | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries.DeliveryEvidenceWorkflowTests.test_release_stages_only_materialized_files_and_owned_deletions tests.template_contract.delivery.test_ci_boundaries.DeliveryEvidenceWorkflowTests.test_identical_release_materialization_has_empty_cached_diff` | 0 | PASS | Work Performed | true | none |
| EVD-0142 | AC-0002 | WU2 | automated | Windows ACL and temporary rsync tool before later formatting | Windows Python 3.12, Git Bash, rsync 3.5.2, PYTHONUTF8=1 and LC_ALL=C | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.delivery.test_ci_boundaries` | 0 | PASS | Work Performed | true | EVD-0127; EVD-0128 |
| EVD-0143 | AC-0002 | WU2 | automated | creator termination after native creation and before wrapper return, before later formatting | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_creator_dies_after_native_creation_before_return` | 0 | PASS | Work Performed | true | none |
| EVD-0144 | AC-0002 | WU2 | automated | unused process kill wrapper removed before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0145 | AC-0002 | WU2 | automated | Windows ACL and creator-death tests while formatting completed | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.delivery.test_ci_boundaries tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0146 | AC-0002 | WU2 | automated | direct commands before ASCII status correction | Windows Python 3.12 with PYTHONUTF8=0 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_readiness_commands.DesignInitializationTests.test_direct_validation_supports_legacy_windows_code_page` | 1 | FAIL | Work Performed | true | none |
| EVD-0147 | AC-0002 | WU2 | automated | direct commands after ASCII status correction before this evidence entry | Windows Python 3.12 | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_readiness_commands.DesignInitializationTests.test_direct_validation_supports_legacy_windows_code_page` | 0 | PASS | Work Performed | true | EVD-0146 |
| EVD-0148 | AC-0002 | WU2 | automated | template identity fixture before correction | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_readiness_commands` | 1 | FAIL | Work Performed | true | none |
| EVD-0149 | AC-0002 | WU2 | automated | template identity fixture after correction before this evidence entry | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.profiles.test_readiness_commands` | 0 | PASS | Work Performed | true | EVD-0148 |
| EVD-0150 | AC-0002 | WU2 | automated | Windows stale path diagnostic before normalization | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.workspace.test_workspace_inventory` | 1 | FAIL | Work Performed | true | none |
| EVD-0151 | AC-0002 | WU2 | automated | Windows stale path diagnostic after normalization before this evidence entry | Windows Python 3.12 and Git Bash | `.\.workspace-env\venv\Scripts\python.exe -B -m unittest tests.template_contract.workspace.test_workspace_inventory` | 0 | PASS | Work Performed | true | EVD-0150 |
| EVD-0152 | AC-0002 | WU2 | automated | identity fixture and rsync condition after correction before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest tests.template_contract.delivery.test_ci_boundaries tests.template_contract.profiles.test_readiness_commands tests.template_contract.workspace.test_workspace_inventory` | 0 | PASS | Work Performed | true | none |
| EVD-0153 | AC-0003 | WU3 | automated | simulated tag change after last tag read and before publication, before this evidence entry | Windows Python 3.12, Git Bash and synthetic GitHub CLI | `.\.workspace-env\venv\Scripts\python.exe -B -` | 0 | FAIL | Work Performed | true | none |
| EVD-0154 | AC-0002 | WU2 | automated | Windows host Podman readiness | Windows Podman | `podman machine list --format json` | 1 | FAIL | Work Performed | true | none |
| EVD-0155 | AC-0002 | WU2 | automated | synthetic installer death, previous environment recovery and surviving child write | Windows Python 3.12, temporary workspace, preliminary reviewer | `python -B -` | 0 | FAIL | Work Performed | true | none |
| EVD-0156 | AC-0002 | WU2 | automated | local Windows Job and setup changes before this evidence entry | Windows Python 3.12, 68 tests, 19 skipped | `python -B -m unittest tests.template_contract.setup.test_validation_env` | 0 | PASS | Work Performed | true | EVD-0155 |
| EVD-0157 | AC-0002 | WU2 | automated | isolated PR 5 clone with current local changes before this evidence entry | Windows Python 3.12, UTF-8 mode, sandbox account | `python -B -m unittest discover -s tests/template_contract -t .` | 1 | CANCELLED | Work Performed | true | none |
| EVD-0158 | AC-0002 | WU2 | automated | isolated PR 5 clone with current local changes before this evidence entry | Windows Python 3.12, UTF-8 mode, sandbox account | `python -B -m unittest discover -v -f -s tests/template_contract -t .` | 1 | FAIL | Work Performed | true | none |
| EVD-0159 | AC-0002 | WU2 | automated | temporary test-only Git Bash path experiment, later removed | Windows Python 3.12, UTF-8 mode, sandbox account | `python -B -m unittest tests.template_contract.delivery.test_application_verification_boundary` | 1 | FAIL | Work Performed | true | none |
| EVD-0160 | AC-0002 | WU2 | automated | corrected application verifier test module before this evidence entry | Windows Python 3.12, Git Bash, UTF-8 mode | `python -B -m unittest -v tests.template_contract.delivery.test_application_verification_boundary` | 0 | PASS | Work Performed | true | EVD-0159 |
| EVD-0161 | AC-0002 | WU2 | automated | corrected checkout test module before this evidence entry | Windows Python 3.12, Git Bash, UTF-8 mode | `python -B -m unittest -f tests.template_contract.delivery.test_checkout_materialization` | 0 | PASS | Work Performed | true | none |
| EVD-0162 | AC-0002 | WU2 | automated | two corrected delivery test modules before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest -f tests.template_contract.delivery.test_application_verification_boundary tests.template_contract.delivery.test_checkout_materialization` | 0 | PASS | Work Performed | true | none |
| EVD-0163 | AC-0002 | WU2 | automated | isolated PR 5 clone after two test fixes before this evidence entry | Windows Python 3.12, Git Bash, 52 tests, 2 rsync skips | `python -B -m unittest discover -v -f -s tests/template_contract -t .` | 1 | FAIL | Work Performed | true | none |
| EVD-0164 | AC-0002 | WU2 | automated | fixture-local Windows Python shim before this evidence entry | Windows Python 3.12, Git Bash | `python -B -m unittest -v tests.template_contract.delivery.test_ci_boundaries.HostedJsExecutionTests` | 0 | PASS | Work Performed | true | none |
| EVD-0165 | AC-0002 | WU2 | automated | fixture-local Windows Python shim before this evidence entry | WSL Linux Python 3 | `python3 -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.HostedJsExecutionTests` | 0 | PASS | Work Performed | true | none |
| EVD-0166 | AC-0002 | WU2 | automated | three changed delivery test modules before this evidence entry | Windows Ruff | `python -m ruff check tests/template_contract/delivery/test_application_verification_boundary.py tests/template_contract/delivery/test_checkout_materialization.py tests/template_contract/delivery/test_ci_boundaries.py` | 1 | FAIL | Work Performed | false | none |
| EVD-0167 | AC-0002 | WU2 | automated | isolated PR 5 clone after fixture update, before later fixes | Windows Python 3.12, Git Bash, 56 tests, 2 rsync skips | `python -B -m unittest discover -f -s tests/template_contract -t .` | 1 | FAIL | Work Performed | true | none |
| EVD-0168 | AC-0002 | WU2 | automated | two security fixtures after Windows Python path correction | Windows Python 3.12, Git Bash | `python -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_invalid_security_manifest_fails_before_installation tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_counts_one_full_target_finding_once` | 0 | PASS | Work Performed | true | none |
| EVD-0169 | AC-0002 | WU2 | automated | same two security fixtures | WSL Linux Python 3 | `python3 -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_invalid_security_manifest_fails_before_installation tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_counts_one_full_target_finding_once` | 0 | PASS | Work Performed | true | none |
| EVD-0170 | AC-0002 | WU2 | automated | security fixture class before later fixture correction | Windows Python 3.12, Git Bash, fail-fast | `python -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests` | 1 | FAIL | Work Performed | true | none |
| EVD-0171 | AC-0002 | WU2 | automated | two security fixtures after Python shim correction | Windows Python 3.12, Git Bash | `python -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_invalid_security_manifest_fails_before_installation tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_counts_one_full_target_finding_once` | 0 | PASS | Work Performed | true | none |
| EVD-0172 | AC-0002 | WU2 | automated | same two security fixtures | WSL Linux Python 3 | `python3 -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_invalid_security_manifest_fails_before_installation tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests.test_standalone_security_counts_one_full_target_finding_once` | 0 | PASS | Work Performed | true | none |
| EVD-0173 | AC-0002 | WU2 | automated | security fixture class after Windows Python path corrections | Windows Python 3.12, Git Bash | `python -B -m unittest -f tests.template_contract.delivery.test_ci_boundaries.StackToolchainTests` | 0 | PASS | Work Performed | true | EVD-0170 |
| EVD-0174 | AC-0002 | WU2 | automated | forced installer exit and unconfirmed child exit before recovery marker | Windows Python 3.12, owned temporary environment | `python -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_killed_installer_cannot_write_after_recovery tests.template_contract.setup.test_validation_env.LockTests.test_unconfirmed_child_exit_preserves_partial_install_and_backup` | 1 | FAIL | Work Performed | true | none |
| EVD-0175 | AC-0002 | WU2 | automated | same tests after recovery marker and Job cleanup change | Windows Python 3.12, owned temporary environment | `python -B -m unittest tests.template_contract.setup.test_validation_env.LockTests.test_killed_installer_cannot_write_after_recovery tests.template_contract.setup.test_validation_env.LockTests.test_unconfirmed_child_exit_preserves_partial_install_and_backup` | 0 | PASS | Work Performed | true | EVD-0174 |
| EVD-0176 | AC-0002 | WU2 | automated | Windows recovery, ownership, preflight and process-profile changes | Windows Python 3.12, 75 tests, 1 skip | `python -B -m unittest -f tests.template_contract.setup.test_validation_env.LockTests tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0177 | AC-0002 | WU2 | automated | same recovery and delivery test changes | WSL Linux Python 3, 90 tests, 35 skips | `python3 -B -m unittest -f tests.template_contract.setup.test_validation_env.LockTests tests.template_contract.profiles.test_profile_execution tests.template_contract.delivery.test_application_verification_boundary tests.template_contract.delivery.test_checkout_materialization` | 0 | PASS | Work Performed | true | none |
| EVD-0178 | AC-0002 | WU2 | automated | actual Windows install, update and removal with current lock | Windows Python 3.12, disposable repository, actual pinned wheels | `python -B -` | 0 | PASS | Work Performed | true | none |
| EVD-0179 | AC-0002 | WU2 | automated | corrected backup retention, detach and preflight behavior | Windows Python 3.12, 4 focused recovery tests | `python -B -m unittest -f tests.template_contract.setup.test_validation_env.LockTests.test_partial_remove_cannot_discard_the_previous_backup_on_retry tests.template_contract.setup.test_validation_env.LockTests.test_delete_error_restores_the_owned_live_name tests.template_contract.setup.test_validation_env.LockTests.test_interrupted_stage_deletion_preserves_a_recoverable_live_path tests.template_contract.setup.test_validation_env.LockTests.test_unconfirmed_preflight_leaves_live_venv_in_place` | 0 | PASS | Work Performed | true | none |
| EVD-0180 | AC-0002 | WU2 | automated | completion marker invalidation and Job confirmation error refinement | Windows Python 3.12, 5 focused cases | `python -B -m unittest -f tests.template_contract.setup.test_validation_env.LockTests.test_partial_remove_cannot_discard_the_previous_backup_on_retry tests.template_contract.setup.test_validation_env.LockTests.test_delete_error_restores_the_owned_live_name tests.template_contract.setup.test_validation_env.LockTests.test_interrupted_stage_deletion_preserves_a_recoverable_live_path tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_rejects_unobserved_descendant tests.template_contract.profiles.test_profile_execution.ProfileExecutionTests.test_windows_job_redacts_launch_failure` | 0 | PASS | Work Performed | true | none |
| EVD-0181 | AC-0002 | WU2 | automated | retired backups remain unavailable for recovery and removal resumes | Windows Python 3.12, 2 focused cases | `python -B -m unittest -f tests.template_contract.setup.test_validation_env.LockTests.test_partial_backup_deletion_cannot_restore_it_and_remove_resumes tests.template_contract.setup.test_validation_env.LockTests.test_update_reports_incomplete_backup_cleanup` | 0 | PASS | Work Performed | true | none |
| EVD-0182 | AC-0002 | WU2 | automated | retry after deletion of the inner ownership marker and final directory removal failure | Windows Python 3.12, 5 focused recovery cases | `python -B -m unittest -f tests.template_contract.setup.test_validation_env.LockTests.test_remove_retries_after_the_retired_owner_marker_is_gone tests.template_contract.setup.test_validation_env.LockTests.test_partial_backup_deletion_cannot_restore_it_and_remove_resumes tests.template_contract.setup.test_validation_env.LockTests.test_update_reports_incomplete_backup_cleanup tests.template_contract.setup.test_validation_env.LockTests.test_interrupted_stage_deletion_preserves_a_recoverable_live_path tests.template_contract.setup.test_validation_env.LockTests.test_delete_error_restores_the_owned_live_name` | 0 | PASS | Work Performed | true | none |
| EVD-0183 | AC-0002 | WU2 | review | Windows recovery implementation and final removal receipt | distinct read-only reviewer, synthetic boundary probes and exact staged patch digest | review | n/a | PASS | Work Performed | true | none |
| EVD-0184 | AC-0002 | WU2 | automated | Linux affected lock, recovery and process-profile tests | Linux via WSL, 79 tests, 39 platform or host skips | `python3 -m unittest tests.template_contract.setup.test_validation_env.LockTests tests.template_contract.profiles.test_profile_execution` | 0 | PASS | Work Performed | true | none |
| EVD-0185 | AC-0002 | WU2 | automated | actual locked Windows toolset lifecycle including repeat removal | native Windows Python 3.12, separate temporary path, pinned wheels | `python -B -` | 0 | PASS | Work Performed | true | none |

##### Resolution Links

EVD-0001 identified a policy authority link which was subsequently corrected;
EVD-0006 verifies the affected readiness check before this evidence entry. It
does not replace a current-input full run. The release test is synthetic and is
not a hosted publication observation.

EVD-0027 exposed one POSIX signal test that is not applicable to Windows,
one subprocess mock that assumes the POSIX launch path, and a missing-command
diagnostic that is emitted by the Windows helper rather than captured by its
caller. EVD-0028 independently reproduced asynchronous descendant termination
at return. A candidate using the Job Object process list to wait for members
also failed this check and was removed; neither it nor the existing helper
resolves the pre-assignment race recorded in EVD-0021.
EVD-0029 ran 32 tests with one POSIX-only skip and one failure: the immediate
descendant termination check. EVD-0030 verifies the corrected launch diagnostic
and Windows working-directory test; it does not resolve process cleanup.
EVD-0031 reports template-distribution as not applicable in this derived
workspace; that member did not run and is not a pass. The full profile does not
replace the failing process regression or Windows tool management tests. A
completion-port notification alone is not an established replacement for the
per-process termination check: Microsoft documents that ordinary job messages
are not guaranteed to arrive. No such completion-port candidate was applied.
EVD-0032 ran 38 tests with 14 errors, two failures, and seven skips, exposing
unsupported POSIX ownership and signal APIs and POSIX sandbox fixture paths.
EVD-0033 and EVD-0034 exposed direct calls that did not follow the Windows CLI
boundary. EVD-0035 verifies the new direct-entry rejection before mutation;
EVD-0036 had three Windows-specific skips. These guards do not implement
Windows toolset management or resolve EVD-0032.
EVD-0037 ran 40 Linux tests with three Windows-specific skips. EVD-0038 ran 40
Windows tests with eight failures, nine errors, and seven skips. EVD-0039 and
EVD-0040 correct two host-dependent path fixtures from EVD-0038; they inspect
Linux command construction only and do not establish Windows isolation support.
EVD-0041 reproduced loss of an embedded carriage return in Python text output;
EVD-0042 verifies preservation of that example while normalizing CRLF line
endings. This is not evidence that arbitrary binary stdout is preserved.
EVD-0043 found Linux-only interpreter and venv paths and missing Windows tool
management status in doctor. EVD-0044 covers the corrected paths, including a
mocked pip invocation; it is not a real Windows installation. EVD-0045 ran 43
Linux tests with five Windows-specific skips. Windows applied tool management
remains unavailable until its ownership, locking and recovery are implemented.
EVD-0046 demonstrated that matching core tool versions did not detect drift in
other locked packages. EVD-0047 adds the state boundary; EVD-0049 and EVD-0050
exercise matching, mismatched and missing package metadata in real temporary
venvs. These checks verify versions, not installed file hashes. EVD-0048 ran
44 Linux tests with five Windows-specific skips before the real-venv test was
added.
EVD-0051 found that unsupported or duplicated lock entries could be silently
ignored. EVD-0052 found that system site packages could satisfy the venv's
version probe. EVD-0053 checks both corrections on Windows; EVD-0054 ran 15
tests with five Windows-specific skips on Linux. The local metadata check does
not verify installed file hashes or establish ownership of a foreign toolset.
EVD-0055 reproduced Windows shared locks incorrectly excluding each other.
EVD-0056 covers shared and exclusive locks across handles and processes, plus
release on process termination. EVD-0057 ran 17 tests with five
Windows-specific skips. These results do not implement Windows tool management.
EVD-0058 found Windows direct resource operations raised an unhandled missing
POSIX API error. EVD-0059 found that the dispatcher could create state before
recognizing an unsupported resource platform. EVD-0060 covers structured
refusal and no state creation; EVD-0061 ran 30 tests with two skips on Linux.
This boundary does not provide Windows systemd-equivalent isolation.
EVD-0062 found that Windows private-directory creation changed the filesystem
before failing on the missing POSIX user ID. EVD-0063 covers refusal before
mutation for the private-directory, run-storage and cleanup signal helpers;
EVD-0064 ran 50 Linux tests with six Windows-specific skips. Windows private
directory access control and cleanup signal handling are not implemented.
EVD-0065 tested a candidate that enumerated job members before termination and
waited on the process handles it could open. The immediate descendant check
still failed; the candidate was removed. A separate diagnostic execution saw
an empty job process list but passed the immediate check, so it does not prove
why the failing execution missed the descendant. Job assignment and confirmed
termination remain open.
An additional synthetic Windows observation found a child in the job while its
parent ran; after the parent exited, the reported job process list was empty
while the child handle was not yet signaled. It demonstrates why a snapshot
taken after parent exit cannot establish termination; it is not a proof for all
execution schedules. EVD-0066 reproduced deletion of an unmarked current venv
when an owned backup existed. EVD-0067 preserves both paths; EVD-0068 ran 51
Linux tests with six Windows-specific skips. An unmarked interrupted stage now
requires explicit investigation instead of automatic deletion.
EVD-0069 identified that installer pip did not use isolated Python mode.
EVD-0070 checks the Windows invocation, EVD-0071 exercises failed-install
rollback against a synthetic PYTHONPATH module on Linux, and EVD-0072 exercises
isolated pip in a real temporary Windows venv. Windows applied tool management
remains unavailable; none of these results is an applied Windows installation.
EVD-0073 exposed interruption after the marked stage was renamed but before
the caller recorded the rename. The revised installer marks a separate stage
before publishing it and preserves unmarked directories. EVD-0074 covers two
actual process kills, cooperative interruption, failed removal and timeout
classification on synthetic Windows fixtures; it does not enable applied
Windows management. EVD-0075 exposed a Linux reservation timeout reported as
a generic resource error. EVD-0076 ran 57 Linux tests with seven Windows-only
skips after correcting that classification. A process killed before marking a
temporary stage can leave that unmarked directory for investigation.
EVD-0082 ran install, update and remove against an isolated temporary Windows
workspace using the committed lock and actual package downloads. Both installed
states matched all locked package versions; removal deleted the venv and kept
the lock file. The temporary root was supplied to the tool manager directly,
so this is not a hosted check or proof of a managed venv in the existing
workspace. EVD-0083 ran 33 Windows tests covering ACLs, junctions, contention,
failure and recovery; EVD-0084 ran 65 Linux tests with 12 Windows-only skips.
The previous `ENV_UNAVAILABLE` results for Windows tool management describe
earlier candidates and are superseded by these observations. Windows isolated
execution and confirmed descendant termination remain unavailable or unresolved.
EVD-0085 invoked the actual CLI against a temporary Git repository: install and
update matched the lock and remove deleted the venv. EVD-0086 failed because
the installer exceeded its script size limit; EVD-0087 confirms the existing
support helper now owns the moved checks. EVD-0088 ran 33 Windows tests and
EVD-0089 ran 65 Linux tests with 12 Windows-only skips after that move. The
current existing workspace venv remains foreign; no adoption or removal was
attempted. Full validation must be refreshed after these final changes.
EVD-0090 re-ran the real Windows CLI after helper consolidation: installation
and update matched the lock, removal deleted the managed venv, and the lock
file was retained. EVD-0091 returned zero after the inventory correction;
template-distribution was not applicable and did not run. The Task evidence
entry itself was added after that full run, so this is not a final-input
aggregate or a substitute for the unresolved process and review requirements.
EVD-0092 identified POSIX-specific test fixtures and Windows isolation cases.
EVD-0093 ran 70 tests with 19 explicit Windows skips; EVD-0094 ran 70 with 12
Windows-only skips on Linux. Windows isolation remains unavailable and skipped
tests do not establish it. EVD-0095 and EVD-0096 exposed solo-review policy and
validator conflicts; EVD-0097 covers the corrected declarations without
claiming any actual human review. EVD-0098 created a short-lived synthetic
process using `PROC_THREAD_ATTRIBUTE_JOB_LIST` and observed job membership;
it preceded the integrated descendant and creator-death tests and the
follow-up independent review.
EVD-0099 found that Git Workflow's accumulated minor revision incorrectly kept
a nonzero patch component; the version was corrected against the committed base.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | EVD-0003 | Await final checks and independent review | none | Governance Architect | none |
| AC-0002 | undecided | pending | EVD-0182; EVD-0183; EVD-0184; EVD-0185 | Follow-up implementation reviewed; final checks and named interruption limit remain | none | Platform Engineer | none |
| AC-0003 | undecided | pending | none | Await reviewed candidate and hosted checks | none | Governance Architect | none |

##### Remaining Conditions

The focused independent review passed. Interruption inside `CreateProcessW`
remains unobserved. Final current-input and hosted delivery checks are
recorded with the follow-up PR.

#### Handoff

##### Promotion Receipt

No promotion has been accepted yet.

##### Next Owner

Platform Engineer continues Windows tool management; Governance Architect
integrates after evidence and high-risk review satisfy the Plan.

## 적용과 확인

### 적용 방법

Use the Task to record actual work and current blockers.

### 확인 기준

Acceptance remains pending until the named conditions are satisfied.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0044-PLAN-0001](../plan.md) | Parent execution plan |

### 외부 근거

The project owner's current instructions authorize the bounded work. Microsoft
documents [Job Object notification delivery](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects)
and [completion-port messages](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_associate_completion_port).
[LockFileEx](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-lockfileex)
documents shared, exclusive and nonblocking file locks.
