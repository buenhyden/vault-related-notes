#!/usr/bin/env python3
"""Verify the script inventory and owner parity contracts."""

from __future__ import annotations

import sys as _sys
from pathlib import Path as _Path

_sys.path.insert(0, str(_Path(__file__).resolve().parents[3]))

import unittest

from tests.template_contract.support.workspace_support import *  # noqa: F401,F403
from tests.template_contract.support.workspace_support import (  # noqa: F401
    WorkspacePathTestCase,
    _build_workspace,
    _fixture_inventory,
)


class WorkspaceOwnerParityTests(unittest.TestCase):
    def test_script_inventory_has_no_manual_ws_command_inventory(self) -> None:
        source = (ROOT / "scripts/validation/workspace_inventory.py").read_text(
            encoding="utf-8"
        )
        self.assertNotIn("EXPECTED_WS_COMMANDS", source)

    def test_script_inventory_detects_help_case_drift_from_derived_sets(
        self,
    ) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory) / "fixture"
            copy_workspace(root)
            ws = root / "scripts/ws.sh"
            mutated, replacements = re.subn(
                r'(?m)^\s*echo "  [a-z][a-z0-9-]*\s+-[^\n]*\n',
                "",
                ws.read_text(encoding="utf-8"),
                count=1,
            )
            self.assertEqual(1, replacements)
            ws.write_text(mutated, encoding="utf-8")

            result = run(
                [
                    sys.executable,
                    "scripts/validation/workspace.py",
                    "script-inventory",
                ],
                cwd=root,
            )

            self.assertNotEqual(0, result.returncode, result.stdout + result.stderr)
            self.assertIn("scripts/ws.sh help/case command drift", result.stdout)

    def test_distribution_excludes_a_symlinked_top_level_search_root(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory) / "fixture"
            root.mkdir()
            outside = Path(directory) / "outside-requirements"
            outside.mkdir()
            (outside / "external-secret-name.md").write_text(
                "external content must not be scanned\n",
                encoding="utf-8",
            )
            docs = root / "docs"
            docs.mkdir()
            (docs / "01.requirements").symlink_to(
                outside,
                target_is_directory=True,
            )

            self.assertEqual([], workspace_distribution._distribution_files(root))

    def test_stale_reference_scan_reports_a_removed_script_in_a_validator(
        self,
    ) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory) / "fixture"
            copy_workspace(root)
            owner = root / "scripts/validation/workspace.py"
            forbidden_reference = "scripts/project-template-identity.py"
            owner.write_text(
                owner.read_text(encoding="utf-8")
                + f"\n# planted non-detector reference: {forbidden_reference}\n",
                encoding="utf-8",
            )

            result = run(
                [
                    sys.executable,
                    "scripts/validation/workspace.py",
                    "script-inventory",
                ],
                cwd=root,
            )

            self.assertNotEqual(0, result.returncode, result.stdout + result.stderr)
            self.assertIn("scripts/validation/workspace.py", result.stdout)
            self.assertIn(forbidden_reference, result.stdout)


class DirectCommandSectionTests(unittest.TestCase):
    def test_generation_seven_reads_only_unique_nested_direct_commands(self) -> None:
        from scripts.validation.workspace_inventory import _direct_command_scripts

        source = (
            "## Workflow\n### Create and Review\n#### Direct Commands\n"
            "`bash scripts/docs/example.sh`\n"
            "#### Other\n`python3 scripts/other.py`\n"
            "### Elsewhere\n`python3 scripts/elsewhere.py`\n"
        )
        self.assertEqual({"docs/example.sh"}, _direct_command_scripts(source))
        wrong_parent = source.replace("### Create and Review", "### Authoring")
        self.assertEqual(set(), _direct_command_scripts(wrong_parent))
        duplicate = source + "#### Direct Commands\n`bash scripts/duplicate.sh`\n"
        self.assertEqual(set(), _direct_command_scripts(duplicate))


if __name__ == "__main__":
    unittest.main()
