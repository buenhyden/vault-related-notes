"""Unit and counterexample tests for WORKSPACE-GOVERNANCE-OWNERSHIP 1.0.1."""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/validation"))
import docs_ownership  # noqa: E402


def _seed_workspace(tmp: Path, instance: dict) -> None:
    contracts = tmp / "docs/99.templates/01.contracts"
    contracts.mkdir(parents=True, exist_ok=True)
    schema_src = (
        ROOT / "docs/99.templates/01.contracts/governance-ownership.schema.json"
    )
    (contracts / "governance-ownership.schema.json").write_text(
        schema_src.read_text(encoding="utf-8"), encoding="utf-8"
    )
    (contracts / "governance-ownership.json").write_text(
        json.dumps(instance, indent=2), encoding="utf-8"
    )


class OwnershipContractTests(unittest.TestCase):
    def test_repository_ownership_contract_passes(self) -> None:
        self.assertEqual(docs_ownership.findings(ROOT), [])
        self.assertEqual(docs_ownership.main(["--root", str(ROOT)]), 0)

    def test_rejects_windows_drive_unc_uri_traversal_and_control_chars(self) -> None:
        bad_paths = [
            "/etc/passwd",
            "C:/Windows/win.ini",
            "C:relative.md",
            "\\\\server\\share\\file.md",
            "file:///tmp/a.md",
            "../outside.md",
            "docs/../outside.md",
            "docs/bad\nname.md",
            "docs/bad\x00name.md",
            "docs\\backslash.md",
        ]
        for bad in bad_paths:
            with self.subTest(bad=bad):
                self.assertFalse(docs_ownership.is_valid_relative_path(bad))

    def test_accepts_unicode_space_and_dot_relative_paths(self) -> None:
        for good in [
            "docs/00.workspace/03.process/documentation-protocol.md",
            "docs/00.workspace/한글 파일 v1.0.md",
            ".agents/governance/preflight.md",
        ]:
            with self.subTest(good=good):
                self.assertTrue(docs_ownership.is_valid_relative_path(good))

    def test_rejects_duplicate_rule_id_and_missing_active_path(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            tmp = Path(raw)
            owner = tmp / "docs/owner.md"
            owner.parent.mkdir(parents=True, exist_ok=True)
            owner.write_text("# owner\n", encoding="utf-8")
            instance = {
                "contract_id": "WORKSPACE-GOVERNANCE-OWNERSHIP",
                "version": "1.0.1",
                "entries": [
                    {
                        "rule_id": "DUP-1",
                        "owner_role": "Governance Architect",
                        "scope": "workspace",
                        "status": "active",
                        "normative_owner": {
                            "path": "docs/owner.md",
                            "format": "markdown",
                        },
                        "consumers": [
                            {"path": "docs/missing.md", "format": "markdown"}
                        ],
                        "projections": [],
                    },
                    {
                        "rule_id": "DUP-1",
                        "owner_role": "Governance Architect",
                        "scope": "workspace",
                        "status": "planned",
                        "normative_owner": {
                            "path": "docs/planned.md",
                            "format": "markdown",
                        },
                        "consumers": [],
                        "projections": [
                            {
                                "path": "C:/evil.md",
                                "format": "markdown",
                                "generated_from": {
                                    "path": "docs/owner.md",
                                    "format": "markdown",
                                },
                                "generator": "../gen.py",
                            }
                        ],
                    },
                ],
            }
            _seed_workspace(tmp, instance)
            issues = docs_ownership.findings(tmp)
            self.assertEqual(docs_ownership.main(["--root", str(tmp)]), 1)
            joined = "\n".join(issues)
            self.assertIn("duplicate rule_id `DUP-1`", joined)
            self.assertIn("active path does not exist `docs/missing.md`", joined)
            self.assertIn("invalid workspaceRelativePath `C:/evil.md`", joined)
            self.assertIn("invalid workspaceRelativePath `../gen.py`", joined)


if __name__ == "__main__":
    unittest.main()
