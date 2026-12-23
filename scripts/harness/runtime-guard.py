#!/usr/bin/env python3
"""PreToolUse and runtime admission guard for shared memory and question budget."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
from question_budget import (
    VALID_PROVIDERS,
    QuestionBudgetError,
    QuestionBudgetLedger,
    TaskKey,
    load_interaction_policy,
)
from workspace_memory_layout import (
    MemoryLayoutError,
    WorkspaceIdentityStore,
    load_shared_memory_contract,
)

ROOT = Path(__file__).resolve().parents[2]
PROFILE_REL = Path(".agents/config/workspace-runtime-profile.json")
DENIED = (
    " Do not ask in plain text instead. Ask fewer questions if some remain, or"
    " decide from the request and the documented defaults. An action that needs"
    " the user's approval stays unapproved: leave it undone and report it as open."
)


def git_dir(tree: Path) -> Path:
    """Return the Git directory of a worktree, which a linked one points to."""
    marker = tree / ".git"
    if not marker.is_file():
        return marker
    gitdir = tree / marker.read_text(encoding="utf-8").removeprefix("gitdir:").strip()
    if not gitdir.is_dir():  # an unresolved pointer must deny, not skip the identity
        raise FileNotFoundError(gitdir)
    return gitdir


def main_worktree(root: Path) -> Path:
    """Return the main worktree, whose memory identity linked worktrees share."""
    if not (root / ".git").is_file():
        return root
    gitdir = git_dir(root)
    pointer = gitdir / "commondir"
    if not pointer.is_file():  # a submodule has its own Git directory
        return root
    common = (gitdir / pointer.read_text(encoding="utf-8").strip()).resolve()
    return common.parent if common.name == ".git" else root


def evaluate_admission(
    root: Path,
    *,
    memory_root: Path | None = None,
) -> dict[str, str]:
    """Fail-closed admission check over interaction-policy and memory identity state."""
    try:
        load_interaction_policy(root)
    except QuestionBudgetError as exc:
        return {"decision": "deny", "reason": f"{exc.code}: {exc}"}

    try:
        contract = load_shared_memory_contract(root)
    except MemoryLayoutError as exc:
        return {"decision": "deny", "reason": f"{exc.code}: {exc}"}

    store = WorkspaceIdentityStore(
        root,
        memory_root
        if memory_root is not None
        else main_worktree(root) / contract["canonical_root"],
    )
    if store.identity_path.exists():
        try:
            identity = store.read()
            store.assert_normal_write_allowed(
                workspace_id=str(identity["workspace_id"]),
                generation=str(identity["generation"]),
            )
        except MemoryLayoutError as exc:
            return {"decision": "deny", "reason": f"{exc.code}: {exc}"}

    return {"decision": "allow"}


def digest(value: object) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def task_id(root: Path, payload: dict) -> str:
    """The work branch, which providers and worktrees share, else the session."""
    here = Path(payload.get("cwd") or root).resolve()
    tree = next((p for p in (here, *here.parents) if (p / ".git").exists()), root)
    if main_worktree(tree).resolve() != main_worktree(root).resolve():
        tree = root  # the session stands in another repository
    # Read, not asked of Git: a Git failure must not look like a detached head.
    head = (git_dir(tree) / "HEAD").read_text(encoding="utf-8").strip()
    branch = head.removeprefix("ref: refs/heads/")
    if branch != head and branch not in ("main", "dev"):
        return f"branch:{branch}"
    for name in ("session_id", "rootConversationId", "conversationId"):
        if payload.get(name):
            return f"session:{payload[name]}"
    raise ValueError("no work branch and no session id")


def reserve_questions(
    root: Path, provider: str, payload: dict, *, memory_root: Path | None = None
) -> dict[str, str]:
    """Count each question of one tool call against the budget of its task."""
    contract = load_shared_memory_contract(root)
    memory = memory_root or main_worktree(root) / contract["canonical_root"]
    admission = evaluate_admission(root, memory_root=memory)
    if admission["decision"] == "deny":
        return admission
    call = payload.get("toolCall") or {"args": payload.get("tool_input")}
    questions = call["args"]["questions"]
    if not isinstance(questions, list) or not questions:
        raise ValueError("no questions in the tool call")
    profile = json.loads((root / PROFILE_REL).read_text(encoding="utf-8"))
    identity = {"workspace_id": profile["workspace_key"], "generation": "none"}
    if (memory / "identity.json").exists():
        identity = WorkspaceIdentityStore(root, memory).read()
    key = TaskKey(
        str(identity["workspace_id"]),
        str(identity["generation"]),
        task_id(root, payload),
    )
    # Not in the memory root, whose store refuses a directory with content. One
    # file for each task, because a ledger holds one task key.
    ledgers = main_worktree(root) / profile["runtime_state_files"]["question_ledger"]
    path = ledgers / f"{digest(key.as_dict())[:32]}.json"
    try:
        # Hashes, so the ledger holds no question text.
        QuestionBudgetLedger(root, path, key).reserve(
            [digest(q) for q in questions], provider=provider
        )
    except QuestionBudgetError as exc:
        return {"decision": "deny", "reason": f"{exc.code}: {exc}"}
    return {"decision": "allow"}


def question_output(provider: str, result: dict[str, str]) -> dict | None:
    """The provider's decision JSON; Claude and Codex read silence as no objection."""
    if result["decision"] == "deny":
        result = result | {"reason": f"{result['reason']}.{DENIED}"}
    if provider == "antigravity":
        return result
    if result["decision"] == "allow":
        return None
    return {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": result["reason"],
        }
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    for name in ("pre-tool-use", "question"):
        cmd = sub.add_parser(name)
        cmd.add_argument("--root", type=Path, default=ROOT)
        cmd.add_argument("--memory-root", type=Path, default=None)
    cmd.add_argument("--provider", choices=sorted(VALID_PROVIDERS), required=True)
    args = parser.parse_args(argv)

    try:
        if args.command == "question":
            payload = json.loads(sys.stdin.buffer.read().decode("utf-8-sig"))
            result = reserve_questions(
                args.root, args.provider, payload, memory_root=args.memory_root
            )
        else:
            result = evaluate_admission(args.root, memory_root=args.memory_root)
    except Exception as exc:  # a crash would let the tool call through
        result = {"decision": "deny", "reason": f"GUARD_FAILED: {type(exc).__name__}"}
    if args.command == "question":
        result = question_output(args.provider, result)
    if result is not None:
        print(json.dumps(result))
    # Antigravity reads the decision from stdout only when the hook exits 0;
    # any other exit is an execution failure and lets the tool call through.
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
