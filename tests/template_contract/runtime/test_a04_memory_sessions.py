"""Focused cross-platform regression tests for A04-MEMORY-SESSIONS."""

from __future__ import annotations

import importlib.util
import sqlite3
import sys
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/lib"))
import session_analysis_support as support  # noqa: E402


def _load_session_capture():
    spec = importlib.util.spec_from_file_location(
        "session_capture_a04", ROOT / "scripts/harness/session-capture.py"
    )
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class A04MemorySessionsTests(unittest.TestCase):
    def test_pending_outbox_does_not_extend_candidate_expiry(self) -> None:
        db = sqlite3.connect(":memory:", isolation_level=None)
        db.execute(
            "CREATE TABLE candidate ("
            "candidate_id TEXT PRIMARY KEY, created_at TEXT NOT NULL,"
            " decision TEXT NOT NULL, decided_at TEXT)"
        )
        db.execute(
            "CREATE TABLE promotion_outbox ("
            "candidate_id TEXT PRIMARY KEY, state TEXT NOT NULL)"
        )
        now = datetime(2026, 12, 13, 12, 0, 0, tzinfo=UTC)
        old_31 = (now - timedelta(days=31)).strftime("%Y-%m-%dT%H:%M:%SZ")
        recent_5 = (now - timedelta(days=5)).strftime("%Y-%m-%dT%H:%M:%SZ")
        db.execute(
            "INSERT INTO candidate VALUES('expired-pending-outbox', ?, 'approved', ?)",
            (old_31, old_31),
        )
        db.execute(
            "INSERT INTO promotion_outbox VALUES('expired-pending-outbox', 'pending')"
        )
        db.execute(
            "INSERT INTO candidate VALUES('active-candidate', ?, 'pending', NULL)",
            (recent_5,),
        )
        removed = support.expire_candidates(db, now)
        self.assertEqual(removed, 1)
        remaining_ids = [r[0] for r in db.execute("SELECT candidate_id FROM candidate")]
        self.assertEqual(remaining_ids, ["active-candidate"])
        outbox_rows = db.execute("SELECT * FROM promotion_outbox").fetchall()
        self.assertEqual(outbox_rows, [])
        db.close()

    def test_session_capture_admits_antigravity_and_rejects_gemini_cli(self) -> None:
        sc = _load_session_capture()
        self.assertIn("antigravity", sc.PROVIDERS)
        self.assertIn("claude", sc.PROVIDERS)
        self.assertIn("codex", sc.PROVIDERS)
        self.assertNotIn("gemini-cli", sc.PROVIDERS)
        self.assertNotIn("gemini", sc.PROVIDERS)


if __name__ == "__main__":
    unittest.main()
