"""Contract tests for A04A shared memory layout and runtime profile (D16)."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/validation"))
import docs_ownership  # noqa: E402


class A04AMemoryLayoutTests(unittest.TestCase):
    def test_shared_memory_contract_satisfies_d16_invariants(self) -> None:
        contract = json.loads(
            (ROOT / ".agents/config/shared-memory-contract.json").read_text(
                encoding="utf-8"
            )
        )
        self.assertEqual(contract["contract_version"], "2.0.0")
        self.assertEqual(
            len(
                {
                    contract["canonical_root"],
                    contract["temporary_root"],
                    contract["worktree_root"],
                }
            ),
            3,
        )
        self.assertEqual(
            contract["identity"]["states"],
            ["uninitialized", "active", "maintenance", "fenced", "verify_only"],
        )
        self.assertFalse(contract["identity"]["derived_from_git_sha"])
        self.assertFalse(contract["identity"]["duplicate_runtime_epoch_field"])
        purposes = [s["purpose"] for s in contract["stores"]]
        self.assertEqual(
            purposes, ["workspace-memory", "session-capture", "session-analysis"]
        )
        self.assertFalse(contract["retention"]["pending_outbox_extends_ttl"])
        self.assertEqual(contract["providers"], ["codex", "claude", "antigravity"])

    def test_workspace_runtime_profile_binds_existing_adapters(self) -> None:
        profile = json.loads(
            (ROOT / ".agents/config/workspace-runtime-profile.json").read_text(
                encoding="utf-8"
            )
        )
        self.assertEqual(profile["profile_version"], "2.0.0")
        self.assertEqual(profile["workspace_mode"], "derived")
        for key, rel in profile["adapters"].items():
            with self.subTest(adapter=key):
                self.assertTrue((ROOT / rel).is_file(), f"missing adapter {rel}")
        self.assertEqual(docs_ownership.findings(ROOT), [])


if __name__ == "__main__":
    unittest.main()
