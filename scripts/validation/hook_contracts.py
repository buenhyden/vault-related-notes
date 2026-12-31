"""Claude and Codex project hooks that runtime_contracts.py enforces exactly."""

from __future__ import annotations

CLAUDE_SESSION_START_COMMAND = (
    'bash "$CLAUDE_PROJECT_DIR/.claude/hooks/session-start.sh"'
)
# The enforcing Git delivery guard (SPEC-0097, the user's standing delegation).
CLAUDE_GIT_GUARD_COMMAND = (
    'python3 "$CLAUDE_PROJECT_DIR/.claude/hooks/git-delivery-guard.py"'
)
# The question budget counts each question tool call (SPEC-0053).
QUESTION_GUARD = "scripts/harness/runtime-guard.py"
CLAUDE_QUESTION_COMMAND = (
    f'python3 "$CLAUDE_PROJECT_DIR/{QUESTION_GUARD}" question --provider claude'
)
# Shape and lint feedback on the edited files (SPEC-0074); it never writes.
EDIT_CHECK_SCRIPT = "scripts/harness/edit-check.py"
# A checkout without the script must not exit 2, which means a finding here.
CLAUDE_EDIT_CHECK_COMMAND = (
    f'[ ! -f "$CLAUDE_PROJECT_DIR/{EDIT_CHECK_SCRIPT}" ]'
    f' || python3 "$CLAUDE_PROJECT_DIR/{EDIT_CHECK_SCRIPT}"'
)
CLAUDE_PRE_TOOL_USE = {
    "Bash|PowerShell": CLAUDE_GIT_GUARD_COMMAND,
    "AskUserQuestion": CLAUDE_QUESTION_COMMAND,
}
# Codex delivers the nearest folder AGENTS.md through one shared, advisory
# script (ADR-0017); Claude imports it through folder CLAUDE.md (ADR-0018).
FOLDER_ROUTER_SCRIPT = "scripts/harness/folder-router-context.py"
# Session capture (SPEC-0112): every capture event runs one bounded spool hook;
# `|| true` keeps a checkout without the script from exiting 2 and blocking.
CAPTURE_SCRIPT = "scripts/harness/session-capture.py"
CLAUDE_CAPTURE_COMMAND = (
    f'python3 "$CLAUDE_PROJECT_DIR/{CAPTURE_SCRIPT}" hook --provider claude || true'
)
NATIVE_BRIEF_SCRIPT = "scripts/harness/native-request-brief.py"
CLAUDE_NATIVE_BRIEF_COMMAND = f'python3 "$CLAUDE_PROJECT_DIR/{NATIVE_BRIEF_SCRIPT}" hook --provider claude || true'
CLAUDE_CAPTURE_EVENTS = (
    "UserPromptSubmit",
    "Stop",
    "StopFailure",
    "PostToolUseFailure",
    "SubagentStop",
    "PreCompact",
    "SessionEnd",
)
CLAUDE_HOOK_MATCHERS = {
    "SessionStart": "*",
    "PreToolUse": tuple(CLAUDE_PRE_TOOL_USE),
    "PostToolUse": "Edit|Write",
    **dict.fromkeys(CLAUDE_CAPTURE_EVENTS, "*"),
}
CODEX_FOLDER_ROUTER_COMMAND = (
    'python3 "$(git rev-parse --show-toplevel 2>/dev/null'
    f' || pwd)/{FOLDER_ROUTER_SCRIPT}" 2>/dev/null'
    " || printf '%s\\n' 'folder-router-context.py failed; advisory context unavailable' >&2"
)
CODEX_HOOK = {"type": "command", "command": CODEX_FOLDER_ROUTER_COMMAND, "timeout": 15}
CODEX_QUESTION_COMMAND = (
    'python3 "$(git rev-parse --show-toplevel 2>/dev/null'
    f' || pwd)/{QUESTION_GUARD}" question --provider codex'
)
CODEX_EDIT_CHECK_COMMAND = (
    'f="$(git rev-parse --show-toplevel 2>/dev/null'
    f' || pwd)/{EDIT_CHECK_SCRIPT}"; [ ! -f "$f" ] || python3 "$f"'
)
CODEX_STATUS = {"statusMessage": "Loading folder AGENTS.md router"}
CODEX_CAPTURE_HOOK = {
    "type": "command",
    "command": (
        'python3 "$(git rev-parse --show-toplevel 2>/dev/null'
        f' || pwd)/{CAPTURE_SCRIPT}" hook --provider codex || true'
    ),
    "timeout": 15,
}
CODEX_ANALYSIS_NOTICE = (
    'python3 "$(git rev-parse --show-toplevel 2>/dev/null || pwd)'
    '/scripts/harness/session-analysis.py" notice 2>/dev/null || true'
)
CODEX_FEEDBACK_NOTICE = (
    'python3 -IB "$(git rev-parse --show-toplevel 2>/dev/null || pwd)'
    '/.agents/skills/template-feedback/scripts/template-feedback.py" notice'
    " 2>/dev/null || true"
)
CODEX_CAPTURE_EVENTS = {
    "SessionStart": {},
    "UserPromptSubmit": {},
    "Stop": {},
    "SubagentStop": {},
    "PreCompact": {},
    "PostCompact": {},
    "SessionEnd": {"timeout": 3},  # the most Codex allows
}
CODEX_HOOKS = {
    "hooks": {
        "PreToolUse": [
            {"matcher": "apply_patch|Bash", "hooks": [CODEX_HOOK | CODEX_STATUS]},
            {
                "matcher": "^request_user_input(_async)?$",
                "hooks": [CODEX_HOOK | {"command": CODEX_QUESTION_COMMAND}],
            },
        ],
        "PostToolUse": [
            {
                "matcher": "apply_patch",
                "hooks": [CODEX_HOOK | {"command": CODEX_EDIT_CHECK_COMMAND}],
            }
        ],
        "PostCompact": [{"matcher": "*", "hooks": [CODEX_HOOK]}],
    }
}
for _event in CODEX_CAPTURE_EVENTS:
    CODEX_HOOKS["hooks"].setdefault(_event, []).append(
        {"matcher": "*", "hooks": [CODEX_CAPTURE_HOOK | CODEX_CAPTURE_EVENTS[_event]]}
    )
for _event, _command in (
    ("SessionStart", CODEX_ANALYSIS_NOTICE),
    ("SessionStart", CODEX_FEEDBACK_NOTICE),
    (
        "UserPromptSubmit",
        CODEX_CAPTURE_HOOK["command"].replace(CAPTURE_SCRIPT, NATIVE_BRIEF_SCRIPT),
    ),
):
    CODEX_HOOKS["hooks"][_event].append(
        {"matcher": "*", "hooks": [CODEX_CAPTURE_HOOK | {"command": _command}]}
    )
