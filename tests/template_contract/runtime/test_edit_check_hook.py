#!/usr/bin/env python3
"""The edit-check hook reads both providers' input and reports without writing."""

from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

ROOT = Path(__file__).resolve().parents[3]
SCRIPT = ROOT / "scripts/harness/edit-check.py"
SPEC = importlib.util.spec_from_file_location("edit_check", SCRIPT)
edit_check = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(edit_check)


class EditCheckTests(unittest.TestCase):
    def setUp(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve() / "repo"
        for name in ("src/a.ts", "src/b.css", "notes.md"):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("x\n", encoding="utf-8")
        (self.root.parent / "outside.ts").write_text("x\n", encoding="utf-8")

    def files(self, **payload: object) -> list[str]:
        return edit_check.edited_files({"cwd": str(self.root), **payload}, self.root)

    def test_both_provider_inputs_name_the_edited_files(self) -> None:
        claude = {"file_path": str(self.root / "src/a.ts")}
        self.assertEqual(["src/a.ts"], self.files(tool_name="Edit", tool_input=claude))
        patch = (
            "*** Begin Patch\n*** Update File: src/a.ts\n*** Add File: src/b.css\n"
            "*** Delete File: src/gone.ts\n*** End Patch"
        )
        self.assertEqual(
            ["src/a.ts", "src/b.css"],
            self.files(tool_name="apply_patch", tool_input={"command": patch}),
        )

    def test_missing_outside_and_malformed_inputs_name_no_file(self) -> None:
        for tool_input in (
            {"file_path": "../outside.ts"},
            {"file_path": "src/missing.ts"},
            {"file_path": 3},
            {},
            None,
        ):
            with self.subTest(tool_input=tool_input):
                self.assertEqual(
                    [], self.files(tool_name="Edit", tool_input=tool_input)
                )
        self.assertEqual([], edit_check.edited_files([], self.root))

    def test_each_tool_gets_only_its_own_types_and_never_writes(self) -> None:
        names = ["src/a.ts", "src/b.css", "notes.md"]
        self.assertEqual([], edit_check.commands(names, self.root))
        for tool in ("oxfmt", "oxlint"):
            program = self.root / "node_modules" / tool / "bin" / tool
            program.parent.mkdir(parents=True)
            program.write_text("", encoding="utf-8")
        with mock.patch.object(edit_check.shutil, "which", return_value="node"):
            shape, lint = edit_check.commands(names, self.root)
        self.assertIn("--check", shape)
        self.assertEqual(["./src/a.ts", "./src/b.css"], shape[-2:])
        self.assertEqual(["--deny-warnings", "./src/a.ts"], lint[-2:])
        with mock.patch.object(edit_check.shutil, "which", return_value="node"):
            self.assertEqual(1, len(edit_check.commands(["scratch.ts"], self.root)))

    def test_a_python_file_gets_the_two_read_only_ruff_checks(self) -> None:
        with mock.patch.object(edit_check.shutil, "which", return_value="ruff"):
            lint, shape = edit_check.commands(["a.py", "notes.md"], self.root)
        self.assertEqual(["ruff", "check", "--force-exclude", "./a.py"], lint)
        self.assertEqual(
            ["ruff", "format", "--check", "--force-exclude", "./a.py"], shape
        )
        with mock.patch.object(edit_check.shutil, "which", return_value=None):
            self.assertEqual([], edit_check.commands(["a.py"], self.root))

    def test_a_utf8_payload_is_read_under_another_locale(self) -> None:
        """A Korean edit must reach the check when the locale is not UTF-8."""
        copy = self.root / "scripts/harness/edit-check.py"
        copy.parent.mkdir(parents=True)
        copy.write_text(
            SCRIPT.read_text(encoding="utf-8").replace(
                "failed = False", "failed = bool(edited_files(payload))"
            ),
            encoding="utf-8",
        )
        payload = {
            "tool_name": "Edit",
            "tool_input": {
                "file_path": str(self.root / "src/a.ts"),
                "new_string": "관련 노트",
            },
        }
        result = subprocess.run(
            [sys.executable, "-X", "utf8=0", str(copy)],
            input=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            env={**os.environ, "PYTHONIOENCODING": "cp949"},
            capture_output=True,
            check=False,
        )
        self.assertEqual(2, result.returncode, result.stderr)

    def test_a_finding_exits_two_and_a_clean_file_or_bad_input_exits_zero(self) -> None:
        # Exit 2 is a Ruff that could not run, not a finding.
        cases = (("sys.exit(1)", 2), ("sys.exit(0)", 0), ("sys.exit(2)", 0))
        for body, expected in cases:
            command = [sys.executable, "-c", f"import sys; print('finding'); {body}"]
            with (
                self.subTest(expected=expected),
                mock.patch.object(edit_check, "commands", return_value=[command]),
                mock.patch.object(edit_check.json, "loads", return_value={}),
                mock.patch.object(edit_check.sys, "stdin", mock.Mock()),
            ):
                self.assertEqual(expected, edit_check.main())
        for text in ("not json", json.dumps({"tool_name": "Edit"})):
            result = subprocess.run(
                [sys.executable, str(SCRIPT)],
                input=text,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual((0, ""), (result.returncode, result.stderr))


if __name__ == "__main__":
    unittest.main()
