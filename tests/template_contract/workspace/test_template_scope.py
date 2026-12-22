"""Verify the template-only marker follows the workspace identity."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from tests.template_contract.support.template_scope import template_only

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()


class TemplateScopeTests(unittest.TestCase):
    def run_marked(self, manifest: str) -> unittest.TestResult:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / ".project-template.json").write_text(manifest, encoding="utf-8")

            class Marked(unittest.TestCase):
                @template_only("a retained record", root=root)
                def runTest(self) -> None:
                    self.fail("ran")

            result = unittest.TestResult()
            Marked().run(result)
            return result

    @staticmethod
    def manifest(mode: str, name: str) -> str:
        return json.dumps(
            {"schema_version": 1, "workspace_mode": mode, "project_name": name}
        )

    def test_a_derived_workspace_skips_with_the_reason(self) -> None:
        result = self.run_marked(self.manifest("derived", "Example"))
        self.assertEqual([], result.failures)
        self.assertEqual(
            ["template-only: needs a retained record"],
            [reason for _, reason in result.skipped],
        )

    def test_the_template_runs_the_test(self) -> None:
        result = self.run_marked(self.manifest("template", "Project-Template"))
        self.assertEqual([], result.skipped)
        self.assertEqual(1, len(result.failures))

    def test_an_unreadable_identity_never_skips(self) -> None:
        with self.assertRaises(ValueError):
            self.run_marked("{}")


if __name__ == "__main__":
    unittest.main()
