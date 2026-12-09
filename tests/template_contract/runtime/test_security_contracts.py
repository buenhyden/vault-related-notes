#!/usr/bin/env python3
"""Contract tests for the governed security validation owner."""

from __future__ import annotations

import contextlib
import io
import json
import os
import runpy
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]
SECURITY_OWNER = ROOT / "scripts/validation/security.py"
WORKSPACE_OWNER = ROOT / "scripts/validation/workspace_constants.py"


def load_security() -> dict[str, object]:
    return runpy.run_path(
        str(SECURITY_OWNER),
        run_name="security_contract_under_test",
    )


class SecurityOwnerContractTests(unittest.TestCase):
    def test_dependency_audit_fails_package_without_supported_lockfile(self) -> None:
        security = load_security()
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "package.json").write_text("{}\n", encoding="utf-8")
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                status = security["run_dependency_audit"](root=root)

        self.assertEqual(1, status)
        self.assertIn(
            "package.json exists without a supported lockfile",
            output.getvalue(),
        )
        self.assertIn("FAILED with 1 issues", output.getvalue())

    def test_dependency_audit_preserves_manager_commands_and_accumulates(self) -> None:
        security = load_security()
        calls: list[tuple[tuple[str, ...], Path | None]] = []
        executable = str(Path("/bin/true").resolve())

        def runner(
            command: list[str], *, cwd: Path | None = None, timeout: float | None = None
        ) -> subprocess.CompletedProcess[str]:
            calls.append((tuple(command), cwd))
            return subprocess.CompletedProcess(command, 0, "", "")

        def lookup(tool: str) -> str | None:
            return executable if tool in {"npm", "corepack"} else None

        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            for name, lockfile in (
                ("npm-app", "package-lock.json"),
                ("pnpm-app", "pnpm-lock.yaml"),
                ("yarn-app", "yarn.lock"),
            ):
                package_root = root / name
                package_root.mkdir()
                (package_root / "package.json").write_text("{}\n", encoding="utf-8")
                (package_root / lockfile).write_text("\n", encoding="utf-8")
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                status = security["run_dependency_audit"](
                    root=root,
                    command_runner=runner,
                    tool_lookup=lookup,
                    environment={},
                )

        self.assertEqual(0, status, output.getvalue())
        self.assertEqual(
            [
                ((executable, "audit", "--audit-level=high"), root / "npm-app"),
                (
                    (executable, "pnpm", "audit", "--audit-level", "high"),
                    root / "pnpm-app",
                ),
                (
                    (executable, "yarn", "npm", "audit", "--severity", "high"),
                    root / "yarn-app",
                ),
            ],
            calls,
        )

    def test_missing_pip_audit_fails_for_an_active_python_manifest(self) -> None:
        security = load_security()
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "requirements.txt").write_text("example==1\n", encoding="utf-8")
            local_output = io.StringIO()
            with contextlib.redirect_stdout(local_output):
                local_status = security["run_dependency_audit"](
                    root=root,
                    tool_lookup=lambda _tool: None,
                    environment={},
                )
            ci_output = io.StringIO()
            with contextlib.redirect_stdout(ci_output):
                ci_status = security["run_dependency_audit"](
                    root=root,
                    tool_lookup=lambda _tool: None,
                    environment={"CI": "true"},
                )

        self.assertEqual(1, local_status, local_output.getvalue())
        self.assertIn("unavailable", local_output.getvalue().lower())
        self.assertNotIn("All dependency audits passed", local_output.getvalue())
        self.assertEqual(1, ci_status)
        self.assertIn("pip-audit is required in CI", ci_output.getvalue())

    def test_python_project_audit_uses_positional_path_and_preserves_failure(
        self,
    ) -> None:
        security = load_security()
        executable = str(Path("/bin/true").resolve())
        for returncode in (0, 1):
            with (
                self.subTest(returncode=returncode),
                tempfile.TemporaryDirectory() as temp,
            ):
                root = Path(temp)
                (root / "pyproject.toml").write_text(
                    '[project]\nname = "audit-fixture"\nversion = "1.0"\n',
                    encoding="utf-8",
                )
                calls: list[tuple[tuple[str, ...], Path | None]] = []

                def runner(
                    command: list[str],
                    *,
                    cwd: Path | None = None,
                    timeout: float | None = None,
                ) -> subprocess.CompletedProcess[str]:
                    calls.append((tuple(command), cwd))
                    return subprocess.CompletedProcess(command, returncode, "", "")

                output = io.StringIO()
                with contextlib.redirect_stdout(output):
                    status = security["run_dependency_audit"](
                        root=root,
                        command_runner=runner,
                        tool_lookup=lambda tool: (
                            executable if tool == "pip-audit" else None
                        ),
                        environment={"CI": "true"},
                    )

                self.assertEqual([((executable, str(root)), None)], calls)
                self.assertEqual(returncode, status, output.getvalue())
                if returncode:
                    self.assertIn(
                        "Dependency audit FAILED with 1 issues.", output.getvalue()
                    )
                else:
                    self.assertIn(
                        "Python project audit: OK for pyproject.toml", output.getvalue()
                    )

    def test_the_commit_stage_scanners_select_provider_paths(self) -> None:
        """A provider-only commit must reach a secret scanner by itself.

        This is the coverage the commit path relies on. While the enforcement point excluded the two provider
        roots globally, every filename-passing hook received an empty list on a
        commit staging only those paths, so the whole-workspace read inside the
        always-run document check was the only thing that looked at them. The
        assertion is on the configuration's own matching rules rather than on
        the presence of a string, because what matters is whether a file is
        selected, not how the exclusion happens to be spelled.
        """

        import re

        import yaml

        config = yaml.safe_load(
            (ROOT / ".pre-commit-config.yaml").read_text(encoding="utf-8")
        )
        global_exclude = re.compile(config["exclude"])
        candidates = (".claude/README.md", ".codex/agents/backend-engineer.toml")
        for candidate in candidates:
            with self.subTest(path=candidate, rule="global exclude"):
                self.assertIsNone(global_exclude.search(candidate))

        hooks = {
            hook["id"]: hook
            for repository in config["repos"]
            for hook in repository["hooks"]
        }
        for scanner in ("gitleaks",):
            hook = hooks[scanner]
            files = re.compile(hook.get("files", ""))
            exclude = hook.get("exclude")
            excluded = re.compile(exclude) if exclude else None
            for candidate in candidates:
                with self.subTest(path=candidate, hook=scanner):
                    self.assertIsNotNone(files.search(candidate))
                    if excluded is not None:
                        self.assertIsNone(excluded.search(candidate))

    def test_the_commit_message_file_reaches_the_message_check(self) -> None:
        """The message check must receive the file Git hands the hook.

        Git passes the message as `.git/COMMIT_EDITMSG`. While the global
        exclude matched `.git/`, the commit-msg hook received an empty file
        list and reported `(no files to check)Skipped` with a zero exit, so no
        commit message was ever validated even though the grammar, the hook,
        and its stage were all declared correctly. A skipped check reads as a
        pass, which is why this asserts on selection rather than on the hook
        being present.
        """

        import re

        import yaml

        config = yaml.safe_load(
            (ROOT / ".pre-commit-config.yaml").read_text(encoding="utf-8")
        )
        message_file = ".git/COMMIT_EDITMSG"
        self.assertIsNone(re.compile(config["exclude"]).search(message_file))

        hook = next(
            candidate
            for repository in config["repos"]
            for candidate in repository["hooks"]
            if candidate["id"] == "commitizen"
        )
        self.assertEqual(hook.get("stages"), ["commit-msg"])
        self.assertIsNotNone(re.compile(hook.get("files", "")).search(message_file))
        hook_exclude = hook.get("exclude")
        if hook_exclude is not None:
            self.assertIsNone(re.compile(hook_exclude).search(message_file))

    def test_dependency_audit_rejects_unsafe_manifest_and_lockfile_nodes(self) -> None:
        security = load_security()
        cases = (
            "package-symlink",
            "lock-symlink",
            "requirements-hardlink",
            "pyproject-fifo",
        )
        for case in cases:
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temp:
                root = Path(temp)
                outside = root / "ordinary-source"
                outside.write_text("{}\n", encoding="utf-8")
                package = root / "package.json"
                lockfile = root / "package-lock.json"
                if case == "package-symlink":
                    package.symlink_to(outside)
                    lockfile.write_text("{}\n", encoding="utf-8")
                elif case == "lock-symlink":
                    package.write_text("{}\n", encoding="utf-8")
                    lockfile.symlink_to(outside)
                elif case == "requirements-hardlink":
                    os.link(outside, root / "requirements.txt")
                else:
                    os.mkfifo(root / "pyproject.toml")
                calls: list[list[str]] = []

                def runner(
                    command: list[str],
                    *,
                    cwd: Path | None = None,
                    timeout: float | None = None,
                ) -> subprocess.CompletedProcess[str]:
                    calls.append(command)
                    return subprocess.CompletedProcess(command, 0, "", "")

                output = io.StringIO()
                with contextlib.redirect_stdout(output):
                    status = security["run_dependency_audit"](
                        root=root,
                        command_runner=runner,
                        tool_lookup=lambda _tool: "/bin/true",
                        environment={"CI": "true"},
                    )

                self.assertEqual(1, status, output.getvalue())
                self.assertEqual([], calls)
                self.assertIn("regular single-link file required", output.getvalue())

    def test_credential_shaped_path_label_cannot_verify_low_entropy_guess(self) -> None:
        security = load_security()
        unsafe_path = ".codex/password=042069.txt"
        safe_path = ".codex/provider-fixture.txt"

        label = security["_display_path"](unsafe_path)

        self.assertEqual("[REDACTED-PATH]", label)
        self.assertNotIn("password", label)
        self.assertNotIn("042069", label)
        self.assertNotIn("f3020e00191a", label)
        self.assertEqual(safe_path, security["_display_path"](safe_path))

    def test_tool_timeouts_fail_closed_without_traceback(self) -> None:
        security = load_security()

        def timeout_runner(
            command: list[str],
            *,
            cwd: Path | None = None,
            timeout: float | None = None,
        ) -> subprocess.CompletedProcess[str]:
            raise subprocess.TimeoutExpired(command, timeout or 0)

        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "package.json").write_text("{}\n", encoding="utf-8")
            (root / "package-lock.json").write_text("{}\n", encoding="utf-8")
            audit_output = io.StringIO()
            with contextlib.redirect_stdout(audit_output):
                audit_status = security["run_dependency_audit"](
                    root=root,
                    command_runner=timeout_runner,
                    tool_lookup=lambda _tool: "/bin/true",
                    environment={"CI": "true"},
                )

        self.assertEqual(1, audit_status, audit_output.getvalue())
        self.assertIn("FAILED", audit_output.getvalue())


if __name__ == "__main__":
    unittest.main()
