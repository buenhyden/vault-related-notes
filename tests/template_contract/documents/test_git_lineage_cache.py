"""Contracts for the in-process reuse of commit-pinned Git reads.

A `show <sha>:<path>` or `ls-tree <sha>` that succeeded starts Git once. A
moving name, a failed read, another environment and `show <sha>` start it
every time.
"""

from __future__ import annotations

import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from scripts.lib import git_lineage

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()


class PinnedReadTests(unittest.TestCase):
    def setUp(self) -> None:
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.git("init", "-q")
        self.first = self.commit("one\n")

    def git(self, *args: str) -> str:
        identity = ("-c", "user.name=Fixture", "-c", "user.email=f@example.invalid")
        return subprocess.run(
            ["git", *identity, *args],
            cwd=self.root,
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()

    def commit(self, text: str) -> str:
        (self.root / "a.txt").write_text(text, encoding="utf-8", newline="\n")
        self.git("add", "a.txt")
        self.git("commit", "-q", "-m", "fixture")
        return self.git("rev-parse", "HEAD")

    def starts(self, *args: str, env: dict[str, str] | None = None) -> tuple[int, list]:
        """Read twice and return how often Git started, and both results."""
        real = subprocess.run
        with mock.patch.object(git_lineage.subprocess, "run", side_effect=real) as run:
            results = [
                git_lineage.run(
                    ["git", *args], cwd=self.root, capture_output=True, env=env
                )
                for _ in range(2)
            ]
        return run.call_count, results

    def test_a_pinned_read_starts_git_once(self) -> None:
        for args in (
            ("show", f"{self.first}:a.txt"),
            ("--no-optional-locks", "ls-tree", "-z", self.first, "--", "a.txt"),
        ):
            with self.subTest(args=args):
                count, (one, two) = self.starts(*args)
                self.assertEqual(1, count)
                self.assertEqual(0, one.returncode)
                self.assertTrue(one.stdout)
                self.assertEqual(one.stdout, two.stdout)

    def test_a_moving_name_is_read_again(self) -> None:
        for args in (("show", "HEAD:a.txt"), ("ls-tree", "HEAD"), ("show", self.first)):
            with self.subTest(args=args):
                self.assertEqual(2, self.starts(*args)[0])
        read = ["git", "show", "HEAD:a.txt"]
        before = git_lineage.run(read, cwd=self.root, capture_output=True).stdout
        self.commit("two\n")
        after = git_lineage.run(read, cwd=self.root, capture_output=True).stdout
        self.assertEqual((b"one\n", b"two\n"), (before, after))

    def test_a_failed_read_is_not_kept(self) -> None:
        count, results = self.starts("show", f"{self.first}:absent.txt")
        self.assertEqual(2, count)
        self.assertTrue(all(result.returncode for result in results))

    def test_another_git_environment_is_another_read(self) -> None:
        read = ("show", f"{self.first}:a.txt")
        self.assertEqual(1, self.starts(*read)[0])
        env = {**os.environ, "GIT_NO_REPLACE_OBJECTS": "1"}
        self.assertEqual(1, self.starts(*read, env=env)[0])


if __name__ == "__main__":
    unittest.main()
