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


class QuestionBudgetHookTests(unittest.TestCase):
    """The provider hooks count questions against one budget for each task."""

    def setUp(self) -> None:
        raw = tempfile.TemporaryDirectory()
        self.addCleanup(raw.cleanup)
        self.root = Path(raw.name)
        for name in (
            "shared-memory-contract.json",
            "interaction-policy.json",
            "workspace-runtime-profile.json",
        ):
            target = self.root / ".agents/config" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes((ROOT / ".agents/config" / name).read_bytes())
        self.switch("feat/x", "init", "-q")

    def switch(self, branch: str, *init: str) -> None:
        if init:
            subprocess.run(["git", *init], cwd=self.root, check=True)
        ref = f"refs/heads/{branch}"
        subprocess.run(["git", "symbolic-ref", "HEAD", ref], cwd=self.root, check=True)

    def start(
        self, provider: str, *asked: str, session: str = "s1", cwd=None, raw=None
    ):
        questions = [{"question": text, "options": []} for text in asked]
        if provider == "antigravity":
            data = {
                "conversationId": session,
                "toolCall": {"name": "ask_question", "args": {"questions": questions}},
            }
        else:
            data = {"session_id": session, "tool_input": {"questions": questions}}
        data["cwd"] = str(cwd or self.root)
        process = subprocess.Popen(
            [
                sys.executable,
                str(ROOT / "scripts/harness/runtime-guard.py"),
                "question",
                *("--provider", provider, "--root", str(self.root)),
            ],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
        )
        process.stdin.write(json.dumps(data).encode() if raw is None else raw)
        process.stdin.close()
        return process

    def ask(self, provider: str, *asked: str, **options) -> str:
        """The denial reason, or an empty string when the question may go out."""
        process = self.start(provider, *asked, **options)
        text = process.stdout.read()
        process.stdout.close()
        self.assertEqual(0, process.wait(30))
        if provider == "antigravity":
            result = json.loads(text)
            return result["reason"] if result["decision"] == "deny" else ""
        if not text:  # silence leaves the provider's own permission flow alone
            return ""
        output = json.loads(text)["hookSpecificOutput"]
        self.assertEqual("PreToolUse", output["hookEventName"])
        self.assertEqual("deny", output["permissionDecision"])
        return output["permissionDecisionReason"]

    def ledgers(self) -> list[Path]:
        folder = self.root / ".workspace/diagnostics/hooks/question-ledger"
        return list(folder.glob("*.json"))

    def test_providers_share_the_budget_of_a_work_branch(self) -> None:
        self.assertEqual("", self.ask("claude", "a?", "b?"))
        self.assertEqual("", self.ask("claude", "a?", "b?"))  # a retry is no question
        self.assertEqual("", self.ask("codex", "c?", session="s2"))
        reason = self.ask("claude", "d?", "e?", "f?")  # two remain
        self.assertIn("BUDGET_EXCEEDED", reason)
        self.assertEqual("", self.ask("antigravity", "d?", "e?", session="s3"))
        for provider in ("claude", "codex", "antigravity"):
            with self.subTest(provider=provider):
                reason = self.ask(provider, "g?")
                self.assertIn("BUDGET_EXCEEDED", reason)
                self.assertIn("stays unapproved", reason)
        self.switch("feat/y")
        self.assertEqual("", self.ask("claude", "g?"))

    def test_a_protected_branch_counts_for_each_session(self) -> None:
        self.switch("main")
        self.assertEqual("", self.ask("claude", *"abcde"))
        self.assertIn("BUDGET_EXCEEDED", self.ask("claude", "f"))
        self.assertEqual("", self.ask("claude", "f", session="s2"))

    def test_a_detached_head_counts_for_each_session(self) -> None:
        (self.root / ".git/HEAD").write_text("0" * 40 + "\n", encoding="utf-8")
        self.assertEqual("", self.ask("codex", *"abcde"))
        self.assertIn("BUDGET_EXCEEDED", self.ask("codex", "f"))
        self.assertEqual("", self.ask("codex", "f", session="s2"))

    def test_the_task_is_the_branch_the_session_works_on(self) -> None:
        gitdir = self.root / ".git/worktrees/linked"
        inner = self.root / "linked/docs"
        gitdir.mkdir(parents=True)
        inner.mkdir(parents=True)
        (gitdir / "commondir").write_text("../..\n", encoding="utf-8")
        (gitdir / "HEAD").write_text("ref: refs/heads/feat/y\n", encoding="utf-8")
        (inner.parent / ".git").write_text(f"gitdir: {gitdir}\n", encoding="utf-8")
        # The hook script stands in the main worktree, the work in a linked one.
        self.assertEqual("", self.ask("claude", *"abcde", cwd=inner))
        self.assertEqual("", self.ask("claude", *"abcde"))
        self.switch("feat/z")
        self.assertIn("BUDGET_EXCEEDED", self.ask("codex", "f", cwd=inner))
        self.assertEqual("", self.ask("claude", "f"))
        with tempfile.TemporaryDirectory() as other:  # another repository
            (Path(other) / ".git").mkdir()
            head = Path(other) / ".git/HEAD"
            head.write_text("ref: refs/heads/feat/other\n", encoding="utf-8")
            self.assertEqual("", self.ask("claude", *"ghij", cwd=other))
        self.assertIn("BUDGET_EXCEEDED", self.ask("claude", "k"))

    def test_an_unreadable_repository_denies(self) -> None:
        (self.root / ".git/HEAD").unlink()
        self.assertIn("GUARD_FAILED", self.ask("claude", "a?"))

    def test_a_memory_identity_that_is_not_active_denies(self) -> None:
        store = layout.WorkspaceIdentityStore(self.root)
        store.initialize(workspace_id="ws-1", generation="gen-1")
        self.assertIn("STATE_DISALLOWED", self.ask("claude", "a?"))

    def test_the_ledger_holds_no_question_text(self) -> None:
        self.assertEqual("", self.ask("claude", "a private question?"))
        (ledger,) = self.ledgers()
        # The memory store refuses a memory root that holds other directories.
        self.assertFalse((self.root / ".workspace-memory").exists())
        self.assertNotIn("private", ledger.read_text(encoding="utf-8"))

    def test_parallel_calls_cannot_exceed_the_budget(self) -> None:
        calls = [self.start("claude", f"q{n}") for n in range(8)]
        allowed = 0
        for process in calls:
            allowed += not process.stdout.read()
            process.stdout.close()
            self.assertEqual(0, process.wait(30))
        self.assertEqual(5, allowed)

    def test_an_unreadable_call_or_store_denies(self) -> None:
        for raw in (b"", b"{", b"[]", b'{"session_id": "s"}'):
            with self.subTest(raw=raw):
                self.assertIn("GUARD_FAILED", self.ask("claude", raw=raw))
        self.assertIn("GUARD_FAILED", self.ask("antigravity"))
        self.assertEqual("", self.ask("claude", "a?"))
        self.ledgers()[0].write_text("{", encoding="utf-8")
        self.assertIn("LEDGER_CORRUPT", self.ask("claude", "b?"))

    def test_every_provider_registers_the_question_hook(self) -> None:
        for path, provider, matcher in (
            (".claude/settings.json", "claude", "AskUserQuestion"),
            (".codex/hooks.json", "codex", "^request_user_input(_async)?$"),
            (".agents/hooks.json", "antigravity", "ask_question"),
        ):
            data = json.loads((ROOT / path).read_text(encoding="utf-8"))
            groups = data.get("runtime-guard") or data["hooks"]
            commands = {
                g["matcher"]: g["hooks"][0]["command"] for g in groups["PreToolUse"]
            }
            with self.subTest(provider=provider):
                self.assertIn("scripts/harness/runtime-guard.py", commands[matcher])
                self.assertIn(f"question --provider {provider}", commands[matcher])


if __name__ == "__main__":
    unittest.main()
