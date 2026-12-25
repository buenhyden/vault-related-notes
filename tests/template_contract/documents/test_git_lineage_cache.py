"""Contracts for the in-process reuse of commit-pinned Git reads.

A read that names only full commit SHAs starts Git once after it answered. A
moving name, a failed read, another environment and `show <sha>` start it
every time. Several commits of one path can be read with one Git process.
"""

from __future__ import annotations

import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from scripts.lib import git_lineage, pending_merge_parent

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()


class RepositoryCase(unittest.TestCase):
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


class PinnedReadTests(RepositoryCase):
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
            ("rev-list", "--reverse", self.first, "--", "a.txt"),
            ("rev-parse", "--verify", f"{self.first}^{{commit}}"),
        ):
            with self.subTest(args=args):
                count, (one, two) = self.starts(*args)
                self.assertEqual(1, count)
                self.assertEqual(0, one.returncode)
                self.assertTrue(one.stdout)
                self.assertEqual(one.stdout, two.stdout)

    def test_an_ancestor_answer_is_kept_for_yes_and_no(self) -> None:
        second = self.commit("two\n")
        for older, newer, code in ((self.first, second, 0), (second, self.first, 1)):
            with self.subTest(code=code):
                count, results = self.starts(
                    "merge-base", "--is-ancestor", older, newer
                )
                self.assertEqual(1, count)
                self.assertEqual([code] * 2, [item.returncode for item in results])

    def test_a_moving_name_is_read_again(self) -> None:
        for args in (
            ("show", "HEAD:a.txt"),
            ("ls-tree", "HEAD"),
            ("show", self.first),
            ("rev-list", "HEAD"),
            ("rev-list", self.first, "HEAD"),
            ("rev-parse", "HEAD^{commit}"),
            ("merge-base", "--is-ancestor", self.first, "HEAD"),
        ):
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

    def test_one_process_reads_a_path_at_many_commits(self) -> None:
        second = self.commit("둘\r\n")
        self.git("rm", "-q", "a.txt")
        self.git("commit", "-q", "-m", "fixture")
        gone = self.git("rev-parse", "HEAD")
        self.git("checkout", "-q", second)
        third = self.commit("three\n")
        revisions = [self.first, second, gone, third]
        for text in (False, True):
            options = {"cwd": self.root, "capture_output": True, "text": text}
            # A fresh process answers each read; the primed one must agree.
            expected = [
                subprocess.run(
                    ["git", "show", f"{revision}:a.txt"],
                    **options,
                    encoding="utf-8" if text else None,
                )
                for revision in revisions
            ]
            real = subprocess.run
            with (
                self.subTest(text=text),
                mock.patch.object(
                    git_lineage.subprocess, "run", side_effect=real
                ) as run,
            ):
                git_lineage.prime_shows(["git"], revisions, "a.txt", **options)
                actual = [
                    git_lineage.run(["git", "show", f"{revision}:a.txt"], **options)
                    for revision in revisions
                ]
                # One batch, and one more start for the commit without the path.
                self.assertEqual(2, run.call_count)
                self.assertEqual(
                    [(item.returncode, item.stdout) for item in expected],
                    [(item.returncode, item.stdout) for item in actual],
                )

    def test_another_git_environment_is_another_read(self) -> None:
        read = ("show", f"{self.first}:a.txt")
        self.assertEqual(1, self.starts(*read)[0])
        env = {**os.environ, "GIT_NO_REPLACE_OBJECTS": "1"}
        self.assertEqual(1, self.starts(*read, env=env)[0])


class MergeMarkerTests(RepositoryCase):
    def test_a_merge_that_starts_and_ends_later_is_seen(self) -> None:
        root = self.root.resolve()
        self.assertIsNone(pending_merge_parent.merge_parent(root))
        marker = root / ".git/MERGE_HEAD"
        marker.write_bytes(self.first.encode() + b"\n")
        self.assertEqual(self.first, pending_merge_parent.merge_parent(root))
        marker.unlink()
        self.assertIsNone(pending_merge_parent.merge_parent(root))


class ConversionOrderTests(RepositoryCase):
    """The conversion base's history answers whether a revision precedes it."""

    def test_only_the_base_and_its_ancestors_precede(self) -> None:
        base = self.commit("two\n")
        later = self.commit("three\n")
        generation = git_lineage.Generation(2, ("SPEC",), base, ())
        for revision, before in (
            (self.first, True),
            (base, True),
            (later, False),
            ("HEAD", False),
            ("HEAD~1", True),
        ):
            with self.subTest(revision=revision):
                self.assertIs(
                    before,
                    git_lineage._before_conversion(self.root, generation, revision),
                )

    def test_an_absent_base_precedes_nothing_and_is_asked_once(self) -> None:
        generation = git_lineage.Generation(2, ("SPEC",), "0" * 40, ())
        real = subprocess.run
        with mock.patch.object(git_lineage.subprocess, "run", side_effect=real) as run:
            for revision in (self.first, self.first, "HEAD"):
                self.assertFalse(
                    git_lineage._before_conversion(self.root, generation, revision)
                )
        self.assertEqual(1, run.call_count)


if __name__ == "__main__":
    unittest.main()
