#!/usr/bin/env python3
"""PreToolUse and runtime admission guard for shared memory and question budget."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
from question_budget import QuestionBudgetError, load_interaction_policy
from workspace_memory_layout import (
    MemoryLayoutError,
    WorkspaceIdentityStore,
    load_shared_memory_contract,
)

ROOT = Path(__file__).resolve().parents[2]


def main_worktree(root: Path) -> Path:
    """Return the main worktree, whose memory identity linked worktrees share."""
    marker = root / ".git"
    if not marker.is_file():
        return root
    gitdir = root / marker.read_text(encoding="utf-8").removeprefix("gitdir:").strip()
    if not gitdir.is_dir():  # an unresolved pointer must deny, not skip the identity
        raise FileNotFoundError(gitdir)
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


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    cmd = sub.add_parser("pre-tool-use")
    cmd.add_argument("--root", type=Path, default=ROOT)
    cmd.add_argument("--memory-root", type=Path, default=None)
    args = parser.parse_args(argv)

    try:
        result = evaluate_admission(args.root, memory_root=args.memory_root)
    except Exception as exc:  # a crash would let the tool call through
        result = {"decision": "deny", "reason": f"GUARD_FAILED: {type(exc).__name__}"}
    print(json.dumps(result))
    # Antigravity reads the decision from stdout only when the hook exits 0;
    # any other exit is an execution failure and lets the tool call through.
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
