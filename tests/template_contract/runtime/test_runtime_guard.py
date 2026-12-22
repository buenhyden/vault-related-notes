"""Unit and counterexample tests for harness runtime-guard and Antigravity wiring."""

from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/lib"))
import workspace_memory_layout as layout


def _load_module(name: str, rel: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class RuntimeGuardTests(unittest.TestCase):
    def test_allows_when_policies_valid_and_no_fenced_identity(self) -> None:
        guard = _load_module("runtime_guard", "scripts/harness/runtime-guard.py")
        with tempfile.TemporaryDirectory() as raw:
            res = guard.evaluate_admission(ROOT, memory_root=Path(raw) / "mem")
            self.assertEqual(res, {"decision": "allow"})

    def test_denies_when_memory_identity_is_fenced_or_maintenance(self) -> None:
        guard = _load_module("runtime_guard", "scripts/harness/runtime-guard.py")
        with tempfile.TemporaryDirectory() as raw:
            mem = Path(raw) / ".workspace-memory"
            store = layout.WorkspaceIdentityStore(ROOT, mem)
            store.initialize(workspace_id="ws-1", generation="gen-1")
            store.transition("maintenance")
            res_maint = guard.evaluate_admission(ROOT, memory_root=mem)
            self.assertEqual(res_maint["decision"], "deny")
            self.assertIn("STATE_DISALLOWED", res_maint["reason"])

            store.transition("fenced")
            res_fenced = guard.evaluate_admission(ROOT, memory_root=mem)
            self.assertEqual(res_fenced["decision"], "deny")
            self.assertIn("WRITE_FENCED", res_fenced["reason"])

            store.transition("verify_only")
            store.transition("active")
            res_active = guard.evaluate_admission(ROOT, memory_root=mem)
            self.assertEqual(res_active, {"decision": "allow"})

    def test_a_linked_worktree_reads_the_main_worktree_identity(self) -> None:
        guard = _load_module("runtime_guard", "scripts/harness/runtime-guard.py")
        with tempfile.TemporaryDirectory() as raw:
            main, linked = Path(raw) / "main", Path(raw) / "linked"
            gitdir = main / ".git/worktrees/linked"
            gitdir.mkdir(parents=True)
            linked.mkdir()
            (gitdir / "commondir").write_text("../..\n", encoding="utf-8")
            (linked / ".git").write_text(f"gitdir: {gitdir}\n", encoding="utf-8")
            self.assertEqual(main.resolve(), guard.main_worktree(linked))
            self.assertEqual(main, guard.main_worktree(main))

            for name in (
                ".agents/config/shared-memory-contract.json",
                ".agents/config/interaction-policy.json",
            ):
                for tree in (main, linked):
                    (tree / name).parent.mkdir(parents=True, exist_ok=True)
                    (tree / name).write_bytes((ROOT / name).read_bytes())
            store = layout.WorkspaceIdentityStore(main)
            store.initialize(workspace_id="ws-1", generation="gen-1")
            store.transition("maintenance")
            for pointer in (str(gitdir), "../main/.git/worktrees/linked"):
                (linked / ".git").write_text(f"gitdir: {pointer}\n", encoding="utf-8")
                with self.subTest(pointer=pointer):
                    result = guard.evaluate_admission(linked)
                    self.assertEqual("deny", result["decision"])
                    self.assertIn("STATE_DISALLOWED", result["reason"])

            (linked / ".git").write_text("gitdir: ../gone\n", encoding="utf-8")
            with self.assertRaises(FileNotFoundError):
                guard.evaluate_admission(linked)

    def test_a_denial_exits_zero_so_the_provider_reads_the_decision(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            memory = Path(raw) / "mem"
            memory.mkdir()
            (memory / "identity.json").write_bytes(b"\xff")
            for name, args in {
                "missing policy": ("--root", raw),
                "unreadable identity": ("--memory-root", str(memory)),
            }.items():
                with self.subTest(name):
                    result = subprocess.run(
                        [
                            sys.executable,
                            str(ROOT / "scripts/harness/runtime-guard.py"),
                            "pre-tool-use",
                            *args,
                        ],
                        capture_output=True,
                        text=True,
                        timeout=30,
                    )
                    self.assertEqual(0, result.returncode)
                    self.assertEqual("deny", json.loads(result.stdout)["decision"])

    def test_denies_fail_closed_when_interaction_policy_missing(self) -> None:
        guard = _load_module("runtime_guard", "scripts/harness/runtime-guard.py")
        with tempfile.TemporaryDirectory() as raw:
            res = guard.evaluate_admission(Path(raw))
            self.assertEqual(res["decision"], "deny")
            self.assertIn("POLICY_MISSING", res["reason"])

    def test_antigravity_hooks_register_runtime_guard_on_pre_tool_use(self) -> None:
        hooks = json.loads((ROOT / ".agents/hooks.json").read_text(encoding="utf-8"))
        cmds = [
            entry["command"]
            for group in hooks["runtime-guard"]["PreToolUse"]
            for entry in group["hooks"]
        ]
        self.assertIn("python3 scripts/harness/runtime-guard.py pre-tool-use", cmds)


if __name__ == "__main__":
    unittest.main()
