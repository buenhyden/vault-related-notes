"""Contract and runtime state-machine tests for A04A shared memory layout (D16)."""

from __future__ import annotations

import importlib.util
import json
import sqlite3
import sys
import tempfile
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/validation"))
sys.path.insert(0, str(ROOT / "scripts/lib"))
import docs_ownership
import workspace_memory_layout as layout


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

    def test_identity_state_machine_and_write_fencing(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            store = layout.WorkspaceIdentityStore(ROOT, Path(raw) / ".workspace-memory")
            store.initialize(workspace_id="ws-1", generation="gen-1")
            with self.assertRaises(layout.MemoryLayoutError) as ctx:
                store.transition("active")
            self.assertEqual(ctx.exception.code, "STATE_DISALLOWED")

            store.transition("maintenance")
            store.transition("fenced", new_generation="gen-2")
            with self.assertRaises(layout.MemoryLayoutError) as fenced_err:
                store.assert_normal_write_allowed(
                    workspace_id="ws-1", generation="gen-2"
                )
            self.assertEqual(fenced_err.exception.code, "WRITE_FENCED")

            store.transition("verify_only")
            now = datetime(2026, 12, 14, 0, 0, 0, tzinfo=UTC)
            good_tok = layout.VerifyToken(
                token_id="tok-1",
                workspace_id="ws-1",
                generation="gen-2",
                purpose="workspace-memory",
                expires_at=(now + timedelta(minutes=5)).isoformat(),
            )
            store.assert_verify_token_allowed(
                good_tok, purpose="workspace-memory", now=now
            )
            expired_tok = layout.VerifyToken(
                token_id="tok-2",
                workspace_id="ws-1",
                generation="gen-2",
                purpose="workspace-memory",
                expires_at=(now - timedelta(seconds=1)).isoformat(),
            )
            with self.assertRaises(layout.MemoryLayoutError) as tok_err:
                store.assert_verify_token_allowed(
                    expired_tok, purpose="workspace-memory", now=now
                )
            self.assertEqual(tok_err.exception.code, "VERIFY_TOKEN_INVALID")

            store.transition("active")
            store.assert_normal_write_allowed(workspace_id="ws-1", generation="gen-2")
            with self.assertRaises(layout.MemoryLayoutError) as gen_err:
                store.assert_normal_write_allowed(
                    workspace_id="ws-1", generation="gen-1"
                )
            self.assertEqual(gen_err.exception.code, "GENERATION_MISMATCH")

    def test_purpose_first_readonly_store_meta_verification(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            db_path = Path(raw) / "memory.sqlite3"
            conn = sqlite3.connect(db_path)
            conn.execute("CREATE TABLE store_meta (key TEXT PRIMARY KEY, value TEXT)")
            conn.executemany(
                "INSERT INTO store_meta VALUES(?, ?)",
                [
                    ("purpose", "workspace-memory"),
                    ("workspace_id", "ws-1"),
                    ("generation", "gen-2"),
                    ("contract_version", "2.0.0"),
                    ("storage_revision", "1"),
                ],
            )
            conn.commit()
            conn.close()

            meta = layout.verify_store_meta_readonly(
                db_path,
                expected_purpose="workspace-memory",
                expected_workspace_id="ws-1",
                expected_generation="gen-2",
            )
            self.assertEqual(meta["purpose"], "workspace-memory")

            with self.assertRaises(layout.MemoryLayoutError) as err:
                layout.verify_store_meta_readonly(
                    db_path,
                    expected_purpose="session-capture",
                    expected_workspace_id="ws-1",
                    expected_generation="gen-2",
                )
            self.assertEqual(err.exception.code, "PURPOSE_MISMATCH")

    def test_memory_store_enforces_d16_write_fence_directly(self) -> None:
        spec = importlib.util.spec_from_file_location(
            "memory_store_d16_under_test", ROOT / "scripts/harness/memory-store.py"
        )
        assert spec and spec.loader
        memory_store = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(memory_store)

        with tempfile.TemporaryDirectory() as raw:
            repo = Path(raw)
            contract_dst = repo / ".agents/config/shared-memory-contract.json"
            contract_dst.parent.mkdir(parents=True, exist_ok=True)
            contract_dst.write_text(
                (ROOT / ".agents/config/shared-memory-contract.json").read_text(
                    encoding="utf-8"
                ),
                encoding="utf-8",
            )
            # Without identity.json, guard is a no-op (legacy compatible)
            self.assertIsNone(layout.assert_memory_write_allowed_if_initialized(repo))

            store = layout.WorkspaceIdentityStore(repo)
            store.initialize(workspace_id="ws-guard", generation="gen-1")
            store.transition("maintenance")
            store.transition("fenced", new_generation="gen-2")

            with mock.patch.object(memory_store, "main_root", return_value=repo):
                with self.assertRaises(memory_store.StoreError) as put_err:
                    memory_store.put(
                        repo,
                        memory_id="m-1",
                        tier="short-term",
                        owner="qa",
                        body={"task_ref": "T-1", "context": "ctx"},
                        sources=["README.md"],
                        expected_revision=0,
                    )
                self.assertEqual(put_err.exception.code, "WRITE_FENCED")

                with self.assertRaises(memory_store.StoreError) as backup_err:
                    memory_store.backup(repo)
                self.assertEqual(backup_err.exception.code, "WRITE_FENCED")

                with self.assertRaises(memory_store.StoreError) as erase_err:
                    memory_store.erase(repo, "m-1", expected_revision=1, apply=True)
                self.assertEqual(erase_err.exception.code, "WRITE_FENCED")

                # A preview writes nothing, so the fence does not refuse it.
                with self.assertRaises(memory_store.StoreError) as preview_err:
                    memory_store.erase(repo, "m-1", expected_revision=1)
                self.assertNotEqual(preview_err.exception.code, "WRITE_FENCED")

            store.transition("verify_only")
            store.transition("active")
            active = layout.assert_memory_write_allowed_if_initialized(repo)
            self.assertIsNotNone(active)
            assert active is not None
            self.assertEqual(active["state"], "active")

    def test_resolve_store_paths_and_migrate_legacy_capture_layout(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            repo = Path(raw)
            contract_dst = repo / ".agents/config/shared-memory-contract.json"
            contract_dst.parent.mkdir(parents=True, exist_ok=True)
            contract_dst.write_text(
                (ROOT / ".agents/config/shared-memory-contract.json").read_text(
                    encoding="utf-8"
                ),
                encoding="utf-8",
            )
            paths = layout.resolve_store_paths(repo)
            self.assertEqual(paths["memory"].name, "memory.sqlite3")
            self.assertEqual(paths["sessions"].name, "sessions.sqlite3")
            self.assertEqual(paths["analysis"].name, "analysis.sqlite3")

            legacy_dir = repo / ".workspace-capture"
            legacy_dir.mkdir(parents=True, exist_ok=True)
            for name in ("capture.sqlite3", "analysis.sqlite3"):
                conn = sqlite3.connect(legacy_dir / name)
                conn.execute("CREATE TABLE sample(id INTEGER PRIMARY KEY)")
                conn.execute("INSERT INTO sample VALUES(1)")
                conn.commit()
                conn.close()

            result = layout.migrate_legacy_capture_layout(
                repo, workspace_id="ws-mig", generation="gen-9"
            )
            self.assertEqual(
                result["migrated"], ["sessions.sqlite3", "analysis.sqlite3"]
            )
            self.assertEqual(result["skipped"], [])
            # Legacy files are preserved non-destructively
            self.assertTrue((legacy_dir / "capture.sqlite3").is_file())
            self.assertTrue((legacy_dir / "analysis.sqlite3").is_file())

            # Target files pass strict read-only store_meta verification
            sess_meta = layout.verify_store_meta_readonly(
                paths["sessions"],
                expected_purpose="session-capture",
                expected_workspace_id="ws-mig",
                expected_generation="gen-9",
            )
            self.assertEqual(sess_meta["contract_version"], "2.0.0")
            ana_meta = layout.verify_store_meta_readonly(
                paths["analysis"],
                expected_purpose="session-analysis",
                expected_workspace_id="ws-mig",
                expected_generation="gen-9",
            )
            self.assertEqual(ana_meta["storage_revision"], "1")

            # Re-running fails closed instead of overwriting existing targets
            with self.assertRaises(layout.MemoryLayoutError) as dup_err:
                layout.migrate_legacy_capture_layout(
                    repo, workspace_id="ws-mig", generation="gen-9"
                )
            self.assertEqual(dup_err.exception.code, "TARGET_EXISTS")


if __name__ == "__main__":
    unittest.main()
