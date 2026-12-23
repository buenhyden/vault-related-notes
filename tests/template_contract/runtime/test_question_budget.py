"""Unit and counterexample tests for task-wide question budget ledger (A03)."""

from __future__ import annotations

import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/lib"))
import question_budget
from validation_env_support import hold_lock


class QuestionBudgetTests(unittest.TestCase):
    def _make_ledger(self, tmp: Path) -> question_budget.QuestionBudgetLedger:
        key = question_budget.TaskKey(
            workspace_id="ws-vault-related-notes",
            generation="gen-1",
            task_id="A03-TEST",
        )
        return question_budget.QuestionBudgetLedger(
            ROOT, tmp / "runtime/question-ledger.json", key
        )

    def test_counts_items_across_providers_subagents_and_blocks_sixth(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            tmp = Path(raw)
            ledger = self._make_ledger(tmp)
            res1 = ledger.reserve(
                ["Q1", "Q2", "Q3"], provider="antigravity", actor="parent"
            )
            self.assertEqual(res1["occupied"], 3)
            res2 = ledger.reserve(["Q4"], provider="claude", actor="child-1")
            self.assertEqual(res2["occupied"], 4)
            # Same question_id retry does not double-count
            retry = ledger.reserve(["Q4"], provider="claude", actor="child-1")
            self.assertEqual(retry["occupied"], 4)
            # 5th question succeeds across provider switch
            res3 = ledger.reserve(["Q5"], provider="codex", actor="resumed-parent")
            self.assertEqual(res3["occupied"], 5)
            # 6th question is rejected
            with self.assertRaises(question_budget.QuestionBudgetError) as ctx:
                ledger.reserve(["Q6"], provider="antigravity", actor="parent")
            self.assertEqual(ctx.exception.code, "BUDGET_EXCEEDED")

    def test_unknown_occupies_budget_while_confirmed_not_emitted_releases(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            tmp = Path(raw)
            ledger = self._make_ledger(tmp)
            ledger.reserve(["Q1", "Q2", "Q3", "Q4", "Q5"], provider="antigravity")
            ledger.mark_emitted("Q1", receipt_id="native-1")
            ledger.mark_answered("Q1", answer_summary="Option A")
            ledger.mark_unknown("Q2", reason="crash before emission receipt")
            self.assertEqual(ledger.occupied_count(), 5)
            # Explicit release with evidence frees 1 slot
            ledger.release_not_emitted("Q5", evidence="tool aborted before UI render")
            self.assertEqual(ledger.occupied_count(), 4)
            res = ledger.reserve(["Q6"], provider="antigravity")
            self.assertEqual(res["occupied"], 5)

    def test_rejects_gemini_cli_provider_and_corrupt_ledger(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            tmp = Path(raw)
            ledger = self._make_ledger(tmp)
            with self.assertRaises(question_budget.QuestionBudgetError) as ctx:
                ledger.reserve(["Q1"], provider="gemini-cli")
            self.assertEqual(ctx.exception.code, "PROVIDER_UNSUPPORTED")

            ledger.ledger_path.parent.mkdir(parents=True, exist_ok=True)
            ledger.ledger_path.write_text("{corrupt", encoding="utf-8")
            with self.assertRaises(question_budget.QuestionBudgetError) as ctx2:
                ledger.reserve(["Q1"], provider="antigravity")
            self.assertEqual(ctx2.exception.code, "LEDGER_CORRUPT")

    def test_a_held_lock_refuses_and_a_free_one_reserves(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            ledger = self._make_ledger(Path(raw))
            folder = ledger.ledger_path.parent
            question_budget._private_parents(folder)
            if os.name != "nt":
                self.assertEqual(0o700, folder.stat().st_mode & 0o777)
            held = hold_lock(folder)
            with (
                mock.patch.object(question_budget, "LOCK_WAIT", 0.1),
                self.assertRaises(question_budget.QuestionBudgetError) as ctx,
            ):
                ledger.reserve(["Q1"], provider="claude")
            os.close(held)
            self.assertEqual(ctx.exception.code, "LEDGER_BUSY")
            self.assertEqual(
                1, ledger.reserve(["Q1", "Q1"], provider="claude")["occupied"]
            )

    def test_fails_closed_when_policy_missing(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            tmp = Path(raw)
            key = question_budget.TaskKey("ws", "gen-1", "T1")
            with self.assertRaises(question_budget.QuestionBudgetError) as ctx:
                question_budget.QuestionBudgetLedger(tmp, tmp / "ledger.json", key)
            self.assertEqual(ctx.exception.code, "POLICY_MISSING")


if __name__ == "__main__":
    unittest.main()
