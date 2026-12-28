"""Contracts for the workspace validation environment.

The hash lock agrees with the repository's tool pins; install, update and
remove act only with `--apply`, only on the venv this workspace owns, and roll
back a failed install; the sandbox shows no host home, runtime socket,
network or secret variable while its positive controls work; a stopped run
removes its own directory; and cleanup removes only this workspace's orphans.
"""

from __future__ import annotations

import importlib.util
import contextlib
import itertools
import json
import os
import re
import signal
import subprocess
import sys
import tempfile
import time
import unittest
import unittest.mock
from pathlib import Path, PurePosixPath

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

ROOT = Path(__file__).resolve().parents[3]
# It reserves host-wide execution places, so a parallel runner must run it alone.
USES_HOST_CAPACITY = True
SCRIPT = ROOT / "scripts/setup/validation-env.py"
_SPEC = importlib.util.spec_from_file_location("validation_env", SCRIPT)
assert _SPEC is not None and _SPEC.loader is not None
ve = importlib.util.module_from_spec(_SPEC)
sys.modules[_SPEC.name] = ve
_SPEC.loader.exec_module(ve)

ENV = {
    "GIT_AUTHOR_NAME": "t",
    "GIT_AUTHOR_EMAIL": "t@example.invalid",
    "GIT_COMMITTER_NAME": "t",
    "GIT_COMMITTER_EMAIL": "t@example.invalid",
    "PATH": "/usr/bin:/bin",
}


def git(cwd: Path, *args: str) -> None:
    subprocess.run(
        ["git", "-C", str(cwd), *args],
        check=True,
        capture_output=True,
        env={**ENV, "HOME": str(cwd)},
    )


def _sandbox_works() -> bool:
    from execution_resources import require_limits

    try:
        require_limits()
        return ve.isolation_probe()["probe"] == "ok"
    except Exception:  # noqa: BLE001 - any failure means the host cannot sandbox
        return False


SANDBOX = _sandbox_works()


class LockTests(unittest.TestCase):
    def test_reservation_timeout_is_reported_as_timeout(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            run = root / "run"
            run.mkdir()
            for resource_code, expected in (
                ("RESOURCE_TIMEOUT", "ENV_TIMEOUT"),
                ("RESOURCE_RUNTIME", "ENV_RESOURCE"),
            ):
                with self.subTest(resource_code=resource_code):
                    with (
                        unittest.mock.patch.object(ve, "main_root", return_value=root),
                        unittest.mock.patch.object(ve, "git", return_value="0" * 40),
                        unittest.mock.patch.object(
                            ve, "_new_run", return_value=(run, None)
                        ),
                        unittest.mock.patch.object(
                            ve, "pool_path", return_value=root / "pool"
                        ),
                        unittest.mock.patch.object(
                            ve.Lease,
                            "reserve",
                            side_effect=ve.ResourceError("synthetic", resource_code),
                        ),
                        unittest.mock.patch.object(
                            ve, "_shielded", contextlib.nullcontext
                        ),
                        unittest.mock.patch.object(
                            ve, "remove_owned", return_value=False
                        ),
                        self.assertRaises(ve.EnvError) as raised,
                    ):
                        ve._sandboxed(root, "HEAD", False, 1, ["true"], False)
                    self.assertEqual(expected, raised.exception.code)

    def test_recovery_preserves_unmarked_current_environment(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            old = root / ve.ENV_DIR / "venv.old-synthetic"
            old.mkdir(parents=True)
            ve.write_marker(
                old, {"workspace": ve.workspace_id(root), "lock_sha256": "old"}
            )
            current = ve.venv_path(root)
            current.mkdir()
            sentinel = current / "unowned-data"
            sentinel.write_text("preserve", encoding="utf-8")
            ve._recover(root)
            self.assertEqual("preserve", sentinel.read_text(encoding="utf-8"))
            self.assertTrue(old.is_dir())

    def test_recovery_keeps_backup_if_partial_cannot_be_removed(self) -> None:
        import validation_env_support as support

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            old = root / ve.ENV_DIR / "venv.old-synthetic"
            old.mkdir(parents=True)
            ve.write_marker(
                old, {"workspace": ve.workspace_id(root), "lock_sha256": "old"}
            )
            previous = old / "previous"
            previous.write_text("preserve", encoding="utf-8")
            stage = ve.venv_path(root)
            stage.mkdir()
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            (stage / "busy-file").write_text("fixture", encoding="utf-8")
            with (
                unittest.mock.patch.object(support, "_clear", return_value=False),
                self.assertRaises(ve.EnvError) as raised,
            ):
                ve._recover(root)
            self.assertEqual("ENV_CLEANUP", raised.exception.code)
            self.assertEqual("preserve", previous.read_text(encoding="utf-8"))
            self.assertEqual(ve.workspace_id(root), ve.read_marker(stage)["workspace"])

    def test_failed_remove_preserves_ownership_marker(self) -> None:
        import validation_env_support as support

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            base = ve.private_dir(root / ve.ENV_DIR)
            stage = base / "venv"
            stage.mkdir()
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            (stage / "busy-file").write_text("fixture", encoding="utf-8")
            with (
                unittest.mock.patch.object(ve, "main_root", return_value=root),
                unittest.mock.patch.object(ve, "recover", return_value={"blocked": []}),
                unittest.mock.patch.object(support, "_clear", return_value=False),
                self.assertRaises(ve.EnvError) as raised,
            ):
                ve.remove(root, True)
            self.assertEqual("ENV_REMOVE", raised.exception.code)
            self.assertEqual(ve.workspace_id(root), ve.read_marker(stage)["workspace"])
            self.assertTrue((stage / "busy-file").exists())

    def test_remove_keeps_stable_lock_path(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            base = ve.private_dir(root / ve.ENV_DIR)
            stage = base / "venv"
            stage.mkdir()
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            with (
                unittest.mock.patch.object(ve, "main_root", return_value=root),
                unittest.mock.patch.object(ve, "recover", return_value={"blocked": []}),
            ):
                self.assertEqual("remove", ve.remove(root, True)["action"])
            self.assertTrue((base / "lock").is_file())

    def test_update_reports_incomplete_backup_cleanup(self) -> None:
        import validation_env_support as support

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            (stage / "busy-file").write_text("fixture", encoding="utf-8")
            result = subprocess.CompletedProcess([], 0, "", "")
            with (
                unittest.mock.patch.object(
                    ve, "_base_interpreter", return_value=Path(sys.executable)
                ),
                unittest.mock.patch.object(ve, "_shielded", contextlib.nullcontext),
                unittest.mock.patch.object(
                    ve, "_run_install_command", return_value=result
                ),
                unittest.mock.patch.object(
                    ve, "_tool_versions", return_value={"tool": "1"}
                ),
                unittest.mock.patch.object(
                    ve, "_tool_versions_match_lock", return_value=True
                ),
                unittest.mock.patch.object(
                    ve, "_installed_pins_match_lock", return_value=True
                ),
                unittest.mock.patch.object(support, "_clear", return_value=False),
                self.assertRaises(ve.EnvError) as raised,
            ):
                ve._install(root, True, True)
            self.assertEqual("ENV_CLEANUP", raised.exception.code)
            pattern = "venv.discard-*" if os.name == "nt" else "venv.old-*"
            backups = list(stage.parent.glob(pattern))
            self.assertEqual(1, len(backups))
            self.assertEqual(
                ve.workspace_id(root), ve.read_marker(backups[0])["workspace"]
            )

    def test_recovery_after_process_killed_before_stage_marker(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(
                stage, {"workspace": ve.workspace_id(root), "lock_sha256": "old"}
            )
            (stage / "previous").write_text("preserve", encoding="utf-8")
            ready = root / "ready"
            driver = (
                "import sys, time; from pathlib import Path; "
                "from tests.template_contract.setup.test_validation_env import ve; "
                "root=Path(sys.argv[1]); ready=Path(sys.argv[2]); "
                "ve._base_interpreter=lambda: Path(sys.executable); "
                "exec('def pause(*args):\\n ready.touch()\\n time.sleep(60)'); "
                "ve.write_marker=pause; ve._install(root, True, True)"
            )
            base_python = getattr(sys, "_base_executable", sys.executable)
            process = subprocess.Popen(
                [base_python, "-c", driver, str(root), str(ready)],
                cwd=ROOT,
                stderr=subprocess.PIPE,
            )
            try:
                deadline = time.monotonic() + 15
                while not ready.exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("install did not reach the unmarked stage")
                    time.sleep(0.01)
                self.assertTrue(ready.exists())
            finally:
                if process.poll() is None:
                    process.kill()
                process.communicate(timeout=10)
            self.assertFalse(stage.exists())
            partials = list((root / ve.ENV_DIR).glob("venv.stage-*"))
            self.assertEqual(1, len(partials))
            ve._recover(root)
            self.assertEqual(
                "preserve", (stage / "previous").read_text(encoding="utf-8")
            )
            self.assertTrue(partials[0].exists())

    def test_recovery_after_process_killed_after_stage_published(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(
                stage, {"workspace": ve.workspace_id(root), "lock_sha256": "old"}
            )
            (stage / "previous").write_text("preserve", encoding="utf-8")
            ready = root / "ready"
            driver = (
                "import sys, time; from pathlib import Path; "
                "from tests.template_contract.setup.test_validation_env import ve; "
                "root=Path(sys.argv[1]); ready=Path(sys.argv[2]); "
                "ve._base_interpreter=lambda: Path(sys.executable); "
                "original=Path.rename; "
                "exec('def pause(path, target):\\n result=original(path,target)\\n"
                ' if path.name.startswith(\\"venv.stage-\\"):\\n  ready.touch()\\n'
                "  time.sleep(60)\\n return result'); "
                "Path.rename=pause; ve._install(root, True, True)"
            )
            base_python = getattr(sys, "_base_executable", sys.executable)
            process = subprocess.Popen(
                [base_python, "-c", driver, str(root), str(ready)],
                cwd=ROOT,
                stderr=subprocess.PIPE,
            )
            try:
                deadline = time.monotonic() + 15
                while not ready.exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("install did not publish the marked stage")
                    time.sleep(0.01)
                self.assertTrue(ready.exists())
            finally:
                if process.poll() is None:
                    process.kill()
                process.communicate(timeout=10)
            self.assertEqual(ve.workspace_id(root), ve.read_marker(stage)["workspace"])
            ve._recover(root)
            self.assertEqual(
                "preserve", (stage / "previous").read_text(encoding="utf-8")
            )

    @unittest.skipUnless(os.name == "nt", "Windows managed tool probes")
    def test_windows_toolset_probes_use_managed_processes(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(
                stage,
                {
                    "workspace": ve.workspace_id(root),
                    "lock_sha256": ve._sha256(ve.LOCK),
                },
            )

            def fake(argv, *, timeout, env=None):
                self.assertTrue((stage.parent / ve.WINDOWS_INSTALL_PENDING).exists())
                return subprocess.CompletedProcess(argv, 0, "synthetic version\n", "")

            with (
                unittest.mock.patch.object(
                    ve, "_run_install_command", side_effect=fake
                ) as runner,
                unittest.mock.patch.object(
                    ve, "_tool_versions_match_lock", return_value=True
                ),
                unittest.mock.patch.object(
                    ve, "_locked_pins", return_value={"pip": "1"}
                ),
            ):
                preview = ve.env_state(root)
                self.assertFalse(preview["verified"])
                runner.assert_not_called()
                state = ve._install(root, True, False)
            self.assertTrue(state["installed"])
            self.assertTrue(state["verified"])
            self.assertEqual(5, runner.call_count)
            commands = [call.args[0] for call in runner.call_args_list]
            self.assertTrue(any("--version" in command for command in commands))
            self.assertTrue(
                any("-I" in command and "-c" in command for command in commands)
            )

    @unittest.skipUnless(os.name == "nt", "Windows interrupted rollback")
    def test_interrupted_stage_deletion_preserves_a_recoverable_live_path(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            old = stage.with_name("venv.old-interrupted")
            stage.mkdir(parents=True)
            old.mkdir()
            owner = {"workspace": ve.workspace_id(root)}
            ve.write_marker(stage, owner)
            ve.write_marker(old, {**owner, "lock_sha256": "old"})
            (old / "previous").touch()

            def interrupt(path, workspace):
                self.assertEqual(owner["workspace"], workspace)
                from validation_env_support import MARKER

                (path / MARKER).unlink()
                raise OSError("interrupted removal")

            with (
                unittest.mock.patch.object(ve, "remove_owned", side_effect=interrupt),
                self.assertRaisesRegex(OSError, "interrupted removal"),
            ):
                ve._recover(root)
            self.assertFalse(stage.exists())
            ve._recover(root)
            self.assertTrue((stage / "previous").is_file())

    @unittest.skipUnless(os.name == "nt", "Windows preflight recovery")
    def test_unconfirmed_preflight_leaves_live_venv_in_place(self):
        import windows_job

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            (stage / "previous").touch()
            (stage / "Scripts").mkdir()
            (stage / "Scripts/pre-commit.exe").touch()
            with (
                unittest.mock.patch.object(
                    windows_job,
                    "_spawn_in_job",
                    side_effect=OSError("Job assignment failed"),
                ) as probe,
                self.assertRaises(ve.EnvError) as raised,
            ):
                ve._install(root, True, True)
            self.assertEqual("ENV_RECOVERY_REQUIRED", raised.exception.code)
            self.assertTrue((stage / "previous").is_file())
            self.assertTrue((stage.parent / ve.WINDOWS_INSTALL_PENDING).exists())
            probe.assert_called_once()

    @unittest.skipUnless(os.name == "nt", "Windows removal error recovery")
    def test_delete_error_restores_the_owned_live_name(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            owner = {"workspace": ve.workspace_id(root)}
            ve.write_marker(stage, owner)
            with (
                unittest.mock.patch.object(
                    ve, "remove_owned", side_effect=PermissionError("denied")
                ),
                self.assertRaisesRegex(PermissionError, "denied"),
            ):
                ve._remove_toolset_path(stage, owner["workspace"])
            self.assertEqual(owner, ve.read_marker(stage))

    @unittest.skipUnless(os.name == "nt", "Windows interrupted backup recovery")
    def test_partial_remove_cannot_discard_the_previous_backup_on_retry(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            ve.private_dir(root / ve.ENV_DIR)
            stage = ve.venv_path(root)
            old = stage.with_name("venv.old-intact")
            stage.mkdir(parents=True)
            old.mkdir()
            owner = {"workspace": ve.workspace_id(root), "lock_sha256": "known"}
            ve.write_marker(stage, owner)
            ve.write_marker(old, owner)
            (stage / "tool.exe").touch()
            (old / "tool.exe").write_bytes(b"backup bytes")

            def partial_remove(path, workspace):
                (path / "tool.exe").unlink()
                raise PermissionError("partial removal")

            with (
                unittest.mock.patch.object(
                    ve, "remove_owned", side_effect=partial_remove
                ),
                self.assertRaisesRegex(PermissionError, "partial removal"),
            ):
                ve._remove_toolset_path(stage, owner["workspace"])
            self.assertFalse((stage / "tool.exe").exists())
            self.assertNotIn("lock_sha256", ve.read_marker(stage))

            def inspect_restored(root, apply, update):
                self.assertEqual(b"backup bytes", (stage / "tool.exe").read_bytes())
                return {"action": "none"}

            with (
                unittest.mock.patch.object(ve, "main_root", return_value=root),
                unittest.mock.patch.object(
                    ve, "_install", side_effect=inspect_restored
                ),
            ):
                self.assertEqual("none", ve.install(root, True)["action"])
            self.assertFalse(old.exists())

    @unittest.skipUnless(os.name == "nt", "Windows backup deletion and retry")
    def test_partial_backup_deletion_cannot_restore_it_and_remove_resumes(self):
        import validation_env_support as support

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            base = ve.private_dir(root / ve.ENV_DIR)
            stage = ve.venv_path(root)
            old = base / "venv.old-complete"
            foreign = base / "venv.discard-foreign"
            owner = {"workspace": ve.workspace_id(root), "lock_sha256": "known"}
            for path in (stage, old, foreign):
                path.mkdir()
            ve.write_marker(stage, owner)
            ve.write_marker(old, owner)
            ve.write_marker(foreign, {"workspace": "foreign"})
            (old / "tool.exe").touch()
            clear = support._clear

            def partial_delete(path):
                self.assertTrue(path.parent.name.startswith("venv.discard-"))
                self.assertTrue(clear(path))
                return False

            with unittest.mock.patch.object(ve, "main_root", return_value=root):
                with (
                    unittest.mock.patch.object(
                        support, "_clear", side_effect=partial_delete
                    ),
                    self.assertRaises(ve.EnvError) as raised,
                ):
                    ve.remove(root, True)
                self.assertEqual("ENV_REMOVE", raised.exception.code)
                self.assertFalse(old.exists())

                with unittest.mock.patch.object(ve, "_install") as install:
                    ve.install(root, True)
                    install.assert_called_once_with(root, True, False)
                self.assertFalse(stage.exists())
                self.assertEqual("remove", ve.remove(root, False)["action"])
                self.assertEqual("remove", ve.remove(root, True)["action"])
                self.assertEqual("none", ve.remove(root, True)["action"])
                self.assertCountEqual(
                    ["lock", foreign.name], [p.name for p in base.iterdir()]
                )

    @unittest.skipUnless(os.name == "nt", "Windows final directory deletion")
    def test_remove_retries_after_the_retired_owner_marker_is_gone(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            base = ve.private_dir(root / ve.ENV_DIR)
            old = base / "venv.old-complete"
            old.mkdir()
            mine = ve.workspace_id(root)
            ve.write_marker(old, {"workspace": mine, "lock_sha256": "known"})
            (old / "tool.exe").touch()
            rmdir = Path.rmdir

            def busy_directory(path):
                if path.parent == base and path.name.startswith("venv.discard-"):
                    raise PermissionError("directory is open")
                rmdir(path)

            with unittest.mock.patch.object(ve, "main_root", return_value=root):
                with (
                    unittest.mock.patch.object(Path, "rmdir", busy_directory),
                    self.assertRaises(ve.EnvError) as raised,
                ):
                    ve.remove(root, True)
                self.assertEqual("ENV_REMOVE", raised.exception.code)
                self.assertFalse(old.exists())
                (retired,) = base.glob("venv.discard-*")
                self.assertIsNone(ve.read_marker(retired))
                self.assertFalse(list(retired.iterdir()))
                self.assertEqual("remove", ve.remove(root, False)["action"])
                self.assertEqual("remove", ve.remove(root, True)["action"])
                self.assertEqual("none", ve.remove(root, True)["action"])
                self.assertEqual(["lock"], [p.name for p in base.iterdir()])

    @unittest.skipUnless(os.name == "nt", "Windows installer process environment")
    def test_windows_installer_preserves_environment_and_captures_output(self) -> None:
        python = str(Path(getattr(sys, "_base_executable", sys.executable)).resolve())
        env = {"SystemRoot": os.environ["SystemRoot"], "SYNTHETIC": "값"}
        command = [
            python,
            "-c",
            "import os,sys; print('ok' if os.environ.get('SYNTHETIC') == '\\uac12' else 'bad'); print('err', file=sys.stderr)",
        ]
        result = ve._run_install_command(command, timeout=30, env=env)
        self.assertEqual(0, result.returncode)
        self.assertEqual("ok", result.stdout.strip())
        self.assertEqual("err", result.stderr.strip())

    @unittest.skipUnless(os.name == "nt", "Windows installer process lifetime")
    def test_killed_installer_cannot_write_after_recovery(self) -> None:
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
        kernel.WaitForSingleObject.restype = wintypes.DWORD
        kernel.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        driver = r"""
import subprocess, sys, time
from pathlib import Path
from tests.template_contract.setup.test_validation_env import ve
root = Path(sys.argv[1])
child = ("import os,sys,time;from pathlib import Path;"
         "r=Path(sys.argv[1]);(r/'ready').write_text(str(os.getpid()));"
         "time.sleep(60)")
ve.main_root = lambda _: root
ve._base_interpreter = lambda: Path(sys.executable)
if hasattr(ve, '_run_install_command'):
    original = ve._run_install_command
    def intercept(argv, **kwargs):
        if len(argv) > 2 and argv[1:3] == ['-m', 'venv']:
            argv = [sys.executable, '-c', child, str(root)]
        return original(argv, **kwargs)
    ve._run_install_command = intercept
else:
    original = ve.subprocess.run
    def intercept(argv, *args, **kwargs):
        if len(argv) > 2 and argv[1:3] == ['-m', 'venv']:
            argv = [sys.executable, '-c', child, str(root)]
        return original(argv, *args, **kwargs)
    ve.subprocess.run = intercept
ve.install(root, True, update=True)
"""
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            envdir = ve.private_dir(root / ve.ENV_DIR)
            stage = ve.venv_path(root)
            stage.mkdir()
            ve.write_marker(
                stage, {"workspace": ve.workspace_id(root), "lock_sha256": "old"}
            )
            (stage / "previous").write_text("preserve", encoding="utf-8")
            base = getattr(sys, "_base_executable", sys.executable)
            process = subprocess.Popen(
                [base, "-c", driver, str(root)], cwd=ROOT, stderr=subprocess.DEVNULL
            )
            child_handle = None
            try:
                ready = root / "ready"
                deadline = time.monotonic() + 20
                while not ready.exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("installer did not launch the synthetic child")
                    time.sleep(0.02)
                self.assertTrue(ready.exists())
                child_handle = kernel.OpenProcess(
                    0x00100001, False, int(ready.read_text())
                )
                self.assertTrue(child_handle)
                process.kill()
                process.wait(timeout=10)
                with (
                    unittest.mock.patch.object(ve, "main_root", return_value=root),
                    self.assertRaises(ve.EnvError) as raised,
                ):
                    ve.install(root, True, update=True)
                self.assertEqual("ENV_RECOVERY_REQUIRED", raised.exception.code)
                self.assertFalse((stage / "previous").exists())
                self.assertEqual(
                    0,
                    kernel.WaitForSingleObject(child_handle, 5000),
                    "installer child survived its owner",
                )
                held = ve.hold_lock(envdir)
                self.assertIsNotNone(held)
                try:
                    # The test holds the actual child handle and observed exit.
                    (envdir / "windows-install.pending").unlink()
                    ve._recover(root)
                finally:
                    if held is not None:
                        os.close(held)
                self.assertEqual("preserve", (stage / "previous").read_text())
            finally:
                if process.poll() is None:
                    process.kill()
                    process.wait(timeout=10)
                if child_handle:
                    if kernel.WaitForSingleObject(child_handle, 0) != 0:
                        kernel.TerminateProcess(child_handle, 1)
                        kernel.WaitForSingleObject(child_handle, 5000)
                    kernel.CloseHandle(child_handle)

    @unittest.skipUnless(os.name == "nt", "Windows installation recovery")
    def test_unconfirmed_child_exit_preserves_partial_install_and_backup(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            (stage / "previous").write_text("preserve", encoding="utf-8")

            def run(argv, **kwargs):
                if argv[1:3] == ["-m", "venv"]:
                    (stage / "partial").touch()
                    raise RuntimeError("Cannot confirm every job process terminated")
                return subprocess.CompletedProcess(argv, 1, "", "")

            with (
                unittest.mock.patch.object(ve, "_run_install_command", side_effect=run),
                self.assertRaises(ve.EnvError) as raised,
            ):
                ve._install(root, True, True)
            self.assertEqual("ENV_RECOVERY_REQUIRED", raised.exception.code)
            self.assertTrue((stage / "partial").is_file())
            self.assertFalse((stage / "previous").exists())
            self.assertEqual(
                ["preserve"],
                [
                    prior.read_text(encoding="utf-8")
                    for prior in stage.parent.glob("venv.old-*/previous")
                ],
            )

    def test_stop_during_stage_publication_restores_previous_venv(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            stage = ve.venv_path(root)
            stage.mkdir(parents=True)
            ve.write_marker(stage, {"workspace": ve.workspace_id(root)})
            (stage / "previous").write_text("preserve", encoding="utf-8")
            rename = Path.rename

            def interrupted(path, target):
                result = rename(path, target)
                if path.name.startswith("venv.stage-"):
                    raise ve._Stop
                return result

            with (
                unittest.mock.patch.object(
                    ve, "_base_interpreter", return_value=Path(sys.executable)
                ),
                unittest.mock.patch.object(ve, "_shielded", contextlib.nullcontext),
                unittest.mock.patch.object(Path, "rename", interrupted),
                self.assertRaises(ve.EnvError) as raised,
            ):
                ve._install(root, True, True)
            self.assertEqual("ENV_STOPPED", raised.exception.code)
            self.assertEqual(
                "preserve", (stage / "previous").read_text(encoding="utf-8")
            )

    @unittest.skipUnless(os.name == "nt", "Windows isolation boundary")
    def test_windows_posix_helpers_refuse_before_creating_state(self) -> None:
        with self.assertRaises(ve.EnvError) as raised:
            ve.runs_base()
        self.assertEqual("ENV_UNAVAILABLE", raised.exception.code)

    @unittest.skipUnless(os.name == "nt", "Windows access control")
    def test_windows_private_directory_has_user_only_acl(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "private"
            self.assertEqual(target, ve.private_dir(target))
            powershell = (
                Path(os.environ["SystemRoot"])
                / "System32/WindowsPowerShell/v1.0/powershell.exe"
            )
            code = (
                "$a=[IO.Directory]::GetAccessControl($env:VRN_TEST_PATH); "
                "$u=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value; "
                "$r=@($a.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier])); "
                "@{owner=($a.GetOwner([Security.Principal.SecurityIdentifier]).Value -eq $u); "
                "protected=$a.AreAccessRulesProtected; count=$r.Count; "
                "user=($r[0].IdentityReference.Value -eq $u)} | ConvertTo-Json -Compress"
            )
            result = subprocess.run(
                [str(powershell), "-NoProfile", "-NonInteractive", "-Command", code],
                env={**os.environ, "VRN_TEST_PATH": str(target)},
                capture_output=True,
                text=True,
                encoding="utf-8",
                check=True,
                timeout=30,
            )
            self.assertEqual(
                {"owner": True, "protected": True, "count": 1, "user": True},
                json.loads(result.stdout),
            )

    @unittest.skipUnless(os.name == "nt", "Windows access control")
    def test_windows_existing_unprotected_directory_is_preserved(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "existing"
            target.mkdir()
            sentinel = target / "keep"
            sentinel.write_text("preserve", encoding="utf-8")
            with self.assertRaises(ve.EnvError) as raised:
                ve.private_dir(target)
            self.assertEqual("ENV_UNSAFE", raised.exception.code)
            self.assertEqual("preserve", sentinel.read_text(encoding="utf-8"))

    @unittest.skipUnless(os.name == "nt", "Windows access control")
    def test_windows_private_directory_rejects_added_access(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            target = ve.private_dir(Path(directory) / "private")
            sentinel = target / "keep"
            sentinel.write_text("preserve", encoding="utf-8")
            powershell = (
                Path(os.environ["SystemRoot"])
                / "System32/WindowsPowerShell/v1.0/powershell.exe"
            )
            code = (
                "$p=$env:VRN_TEST_PATH; $a=[IO.Directory]::GetAccessControl($p); "
                "$sid=New-Object Security.Principal.SecurityIdentifier('S-1-1-0'); "
                "$r=New-Object Security.AccessControl.FileSystemAccessRule($sid,'Read',"
                "'ContainerInherit,ObjectInherit','None','Allow'); "
                "$a.AddAccessRule($r); [IO.Directory]::SetAccessControl($p,$a)"
            )
            subprocess.run(
                [str(powershell), "-NoProfile", "-NonInteractive", "-Command", code],
                env={**os.environ, "VRN_TEST_PATH": str(target)},
                capture_output=True,
                check=True,
                timeout=30,
            )
            with self.assertRaises(ve.EnvError) as raised:
                ve.private_dir(target)
            self.assertEqual("ENV_UNSAFE", raised.exception.code)
            self.assertEqual("preserve", sentinel.read_text(encoding="utf-8"))

    @unittest.skipUnless(os.name == "nt", "Windows junction boundary")
    def test_windows_owner_marker_rejects_junction(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            external = root / "external"
            external.mkdir()
            ve.write_marker(external, {"workspace": "synthetic"})
            junction = root / "junction"
            cmd = Path(os.environ["SystemRoot"]) / "System32/cmd.exe"
            subprocess.run(
                [str(cmd), "/d", "/c", "mklink", "/J", str(junction), str(external)],
                capture_output=True,
                check=True,
                timeout=30,
            )
            self.assertIsNone(ve.read_marker(junction))
            self.assertEqual("synthetic", ve.read_marker(external)["workspace"])
            with self.assertRaises(ve.EnvError) as raised:
                ve.private_dir(junction / "private")
            self.assertEqual("ENV_UNSAFE", raised.exception.code)
            self.assertFalse((external / "private").exists())

    def test_venv_python_uses_platform_layout(self) -> None:
        venv = Path("synthetic-venv")
        expected = (
            venv / "Scripts" / "python.exe"
            if os.name == "nt"
            else venv / "bin" / "python"
        )
        self.assertEqual(expected, ve._venv_python(venv))

    @unittest.skipUnless(os.name == "nt", "Windows interpreter layout")
    def test_windows_base_interpreter_is_usable(self) -> None:
        base = ve._base_interpreter()
        self.assertTrue(base.is_file())
        self.assertEqual(
            base, Path(getattr(sys, "_base_executable", sys.executable)).resolve()
        )

    @unittest.skipUnless(os.name == "nt", "Windows interpreter layout")
    def test_windows_install_uses_venv_python_for_pip(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / ve.ENV_DIR).mkdir()
            result = subprocess.CompletedProcess([], 0, "", "")
            with (
                unittest.mock.patch.object(
                    ve, "_run_install_command", return_value=result
                ) as run,
                unittest.mock.patch.object(
                    ve, "_tool_versions", return_value={"tool": "1"}
                ),
                unittest.mock.patch.object(
                    ve, "_tool_versions_match_lock", return_value=True
                ),
                unittest.mock.patch.object(
                    ve, "_installed_pins_match_lock", return_value=True
                ),
                unittest.mock.patch.object(ve, "_shielded", contextlib.nullcontext),
            ):
                ve._install(root, True, False)
            commands = [call.args[0] for call in run.call_args_list]
            pip = next(command for command in commands if "pip" in command)
            self.assertEqual(
                str(root / ve.ENV_DIR / "venv" / "Scripts" / "python.exe"), pip[0]
            )
            self.assertEqual(["-I", "-m", "pip"], pip[1:4])

    @unittest.skipUnless(os.name == "nt", "Windows tool management lifecycle")
    def test_windows_toolset_install_update_remove_with_mocked_pip(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            versions = {
                "pre-commit": "pre-commit 4.7.0",
                "ruff": "ruff 0.17.8",
                "yamllint": "yamllint 1.38.0",
                "yaml jsonschema": "6.0.5 4.26.0",
            }
            actual_run = ve._run_install_command

            def run(argv, *args, **kwargs):
                if len(argv) > 3 and argv[1:4] == ["-I", "-m", "pip"]:
                    return subprocess.CompletedProcess(argv, 0, "", "")
                return actual_run(argv, *args, **kwargs)

            with (
                unittest.mock.patch.object(ve, "main_root", return_value=root),
                unittest.mock.patch.object(ve, "_tool_versions", return_value=versions),
                unittest.mock.patch.object(
                    ve, "_installed_pins_match_lock", return_value=True
                ),
                unittest.mock.patch.object(ve, "_run_install_command", side_effect=run),
            ):
                self.assertTrue(ve.install(root, True)["matches_lock"])
                shared = ve.hold_lock(root / ve.ENV_DIR, exclusive=False)
                self.assertIsNotNone(shared)
                try:
                    with self.assertRaises(ve.EnvError) as raised:
                        ve.install(root, True, update=True)
                    self.assertEqual("ENV_BUSY", raised.exception.code)
                finally:
                    if shared is not None:
                        os.close(shared)
                self.assertTrue(ve.install(root, True, update=True)["matches_lock"])
                keep = root / ve.ENV_DIR / "keep.txt"
                keep.write_text("preserve", encoding="utf-8")
                self.assertEqual("remove", ve.remove(root, True)["action"])
                self.assertFalse(ve.venv_path(root).exists())
                self.assertEqual("preserve", keep.read_text(encoding="utf-8"))

    @unittest.skipUnless(os.name == "nt", "Windows tool management lifecycle")
    def test_windows_failed_update_restores_owned_environment(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            versions = {
                "pre-commit": "pre-commit 4.7.0",
                "ruff": "ruff 0.17.8",
                "yamllint": "yamllint 1.38.0",
                "yaml jsonschema": "6.0.5 4.26.0",
            }
            actual_run = ve._run_install_command
            fail_pip = False

            def run(argv, *args, **kwargs):
                if len(argv) > 3 and argv[1:4] == ["-I", "-m", "pip"]:
                    return subprocess.CompletedProcess(
                        argv, int(fail_pip), "", "synthetic failure"
                    )
                return actual_run(argv, *args, **kwargs)

            with (
                unittest.mock.patch.object(ve, "main_root", return_value=root),
                unittest.mock.patch.object(ve, "_tool_versions", return_value=versions),
                unittest.mock.patch.object(
                    ve, "_installed_pins_match_lock", return_value=True
                ),
                unittest.mock.patch.object(ve, "_run_install_command", side_effect=run),
            ):
                self.assertTrue(ve.install(root, True)["matches_lock"])
                stage = ve.venv_path(root)
                (stage / "previous").write_text("preserve", encoding="utf-8")
                fail_pip = True
                with self.assertRaises(ve.EnvError) as raised:
                    ve.install(root, True, update=True)
                self.assertEqual("ENV_INSTALL", raised.exception.code)
                self.assertEqual(
                    "preserve", (stage / "previous").read_text(encoding="utf-8")
                )
                self.assertEqual(
                    ve.workspace_id(root), ve.read_marker(stage)["workspace"]
                )
                self.assertEqual([], list((root / ve.ENV_DIR).glob("venv.old-*")))

    @unittest.skipUnless(os.name == "nt", "Windows isolation boundary")
    def test_windows_direct_isolation_is_rejected_before_mutation(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            actions = (
                lambda: ve.run(root, "fast", "HEAD", False, 60),
                lambda: ve.selftest(root, "HEAD"),
                lambda: ve.cleanup(root, True),
            )
            for action in actions:
                with self.subTest(action=action):
                    with self.assertRaises(ve.EnvError) as raised:
                        action()
                    self.assertEqual(raised.exception.code, "ENV_UNAVAILABLE")
                    self.assertEqual(list(root.iterdir()), [])

    def test_toolset_rejects_installed_version_drift(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            venv = ve.venv_path(root)
            venv.mkdir(parents=True)
            ve.write_marker(
                venv,
                {
                    "workspace": ve.workspace_id(root),
                    "lock_sha256": ve._sha256(ve.LOCK),
                },
            )
            versions = {
                "pre-commit": "pre-commit 4.7.0",
                "ruff": "ruff 0.17.8",
                "yamllint": "yamllint 1.38.0",
                "yaml jsonschema": "6.0.5 4.26.0",
            }
            for name in versions:
                with self.subTest(tool=name):
                    actual = {**versions, name: "unexpected 0.0.0"}
                    with unittest.mock.patch.object(
                        ve, "_tool_versions", return_value=actual
                    ):
                        self.assertFalse(
                            ve.env_state(root, runner=ve._run_install_command)[
                                "matches_lock"
                            ]
                        )
            with (
                unittest.mock.patch.object(ve, "_tool_versions", return_value=versions),
                unittest.mock.patch.object(
                    ve, "_installed_pins_match_lock", return_value=True
                ),
            ):
                self.assertTrue(
                    ve.env_state(root, runner=ve._run_install_command)["matches_lock"]
                )

    def test_toolset_rejects_transitive_dependency_drift(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            venv = ve.venv_path(root)
            venv.mkdir(parents=True)
            ve.write_marker(
                venv,
                {
                    "workspace": ve.workspace_id(root),
                    "lock_sha256": ve._sha256(ve.LOCK),
                },
            )
            versions = {
                "pre-commit": "pre-commit 4.7.0",
                "ruff": "ruff 0.17.8",
                "yamllint": "yamllint 1.38.0",
                "yaml jsonschema": "6.0.5 4.26.0",
            }
            with (
                unittest.mock.patch.object(ve, "_tool_versions", return_value=versions),
                unittest.mock.patch.object(
                    ve, "_installed_pins_match_lock", return_value=False
                ),
            ):
                self.assertFalse(
                    ve.env_state(root, runner=ve._run_install_command)["matches_lock"]
                )

    def test_lock_parser_rejects_unknown_and_duplicate_requirements(self) -> None:
        cases = (
            "pkg==1 \\\nother>=2 \\\n",
            "pkg==1 \\\nPKG==2 \\\n",
            "my_pkg==1 \\\nmy-pkg==2 \\\n",
            "pkg==1 \\\nother==2;python_version>'3' \\\n",
        )
        with tempfile.TemporaryDirectory() as directory:
            lock = Path(directory) / "lock"
            for text in cases:
                with self.subTest(text=text):
                    lock.write_text(text, encoding="utf-8")
                    with unittest.mock.patch.object(ve, "LOCK", lock):
                        self.assertEqual({}, ve._locked_pins())

    def test_installed_pins_check_detects_missing_and_mismatched_packages(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            venv = Path(directory) / "venv"
            subprocess.run(
                [sys.executable, "-m", "venv", str(venv)],
                check=True,
                capture_output=True,
                timeout=60,
            )
            python = ve._venv_python(venv)
            version = subprocess.check_output(
                [
                    str(python),
                    "-I",
                    "-c",
                    "import importlib.metadata as m; print(m.version('pip'))",
                ],
                text=True,
                timeout=30,
            ).strip()
            for pins, expected in (
                ({"pip": version}, True),
                ({"pip": "0.0.0"}, False),
                ({"package-that-does-not-exist-vrn": "1"}, False),
            ):
                with self.subTest(pins=pins):
                    with unittest.mock.patch.object(
                        ve, "_locked_pins", return_value=pins
                    ):
                        self.assertEqual(expected, ve._installed_pins_match_lock(venv))

    def test_installed_pins_ignore_system_site_packages(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            venv = Path(directory) / "venv"
            subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "venv",
                    "--system-site-packages",
                    "--without-pip",
                    str(venv),
                ],
                check=True,
                capture_output=True,
                timeout=60,
            )
            python = ve._venv_python(venv)
            version = subprocess.check_output(
                [
                    str(python),
                    "-I",
                    "-c",
                    "import importlib.metadata as m; print(m.version('pip'))",
                ],
                text=True,
                timeout=30,
            ).strip()
            with unittest.mock.patch.object(
                ve, "_locked_pins", return_value={"pip": version}
            ):
                self.assertFalse(ve._installed_pins_match_lock(venv))

    @unittest.skipUnless(os.name == "nt", "Windows pip isolation")
    def test_windows_venv_pip_ignores_pythonpath(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            venv = root / "venv"
            subprocess.run(
                [sys.executable, "-m", "venv", str(venv)],
                check=True,
                capture_output=True,
                timeout=60,
            )
            shadow = root / "shadow"
            shadow.mkdir()
            injected = root / "shadow-ran"
            (shadow / "pip.py").write_text(
                f"from pathlib import Path\nPath({str(injected)!r}).touch()\n",
                encoding="utf-8",
            )
            result = subprocess.run(
                [str(ve._venv_python(venv)), "-I", "-m", "pip", "--version"],
                env={**os.environ, "PYTHONPATH": str(shadow)},
                capture_output=True,
                timeout=30,
                check=False,
            )
            self.assertEqual(0, result.returncode, result.stderr)
            self.assertFalse(injected.exists())

    @unittest.skipUnless(os.name == "nt", "Windows-specific behavior")
    def test_windows_doctor_and_unavailable_isolation(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        root = Path(temporary.name)
        subprocess.run(["git", "init", "-q", str(root)], check=True)
        doctor = subprocess.run(
            [sys.executable, str(SCRIPT), "doctor"],
            cwd=root,
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=True,
        )
        report = json.loads(doctor.stdout)
        self.assertFalse(report["isolation"]["available"])
        self.assertIn("Linux only", report["isolation"]["reason"])
        self.assertTrue(report["toolset_management"]["available"])
        preview = subprocess.run(
            [sys.executable, str(SCRIPT), "install"],
            cwd=root,
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=True,
        )
        self.assertFalse(json.loads(preview.stdout)["applied"])
        run = subprocess.run(
            [sys.executable, str(SCRIPT), "run"],
            cwd=root,
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        self.assertEqual(2, run.returncode)
        self.assertEqual("ENV_UNAVAILABLE", json.loads(run.stderr)["error"])

    def test_exclusive_lock_prevents_a_second_holder(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            first = ve.hold_lock(path)
            self.assertIsNotNone(first)
            try:
                self.assertFalse(ve.lock_free(path))
                self.assertIsNone(ve.hold_lock(path))
            finally:
                os.close(first)
            self.assertTrue(ve.lock_free(path))

    def test_shared_locks_coexist_and_exclude_a_writer(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            first = ve.hold_lock(path, exclusive=False)
            self.assertIsNotNone(first)
            second = None
            try:
                second = ve.hold_lock(path, exclusive=False)
                self.assertIsNotNone(second)
                self.assertIsNone(ve.hold_lock(path, exclusive=True))
                os.close(first)
                first = None
                self.assertIsNone(ve.hold_lock(path, exclusive=True))
            finally:
                if first is not None:
                    os.close(first)
                if second is not None:
                    os.close(second)
            writer = ve.hold_lock(path, exclusive=True)
            self.assertIsNotNone(writer)
            if writer is not None:
                os.close(writer)

    def test_lock_is_released_when_holder_process_terminates(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            source = (
                "import os, sys, time; "
                "sys.path.insert(0, sys.argv[1]); "
                "from validation_env_support import hold_lock; "
                "from pathlib import Path; "
                "fd = hold_lock(Path(sys.argv[2])); "
                "assert fd is not None; "
                "Path(sys.argv[2], 'ready').touch(); time.sleep(60)"
            )
            process = subprocess.Popen(
                [sys.executable, "-c", source, str(ROOT / "scripts/lib"), str(path)],
                stderr=subprocess.PIPE,
                text=True,
            )
            try:
                deadline = time.monotonic() + 10
                while not (path / "ready").exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("lock holder did not become ready")
                    time.sleep(0.01)
                self.assertTrue((path / "ready").exists())
                self.assertFalse(ve.lock_free(path))
                self.assertIsNone(ve.hold_lock(path))
            finally:
                process.kill()
                process.communicate(timeout=10)
            self.assertTrue(ve.lock_free(path))

    def test_shared_lock_is_compatible_across_processes(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            source = (
                "import sys, time; "
                "sys.path.insert(0, sys.argv[1]); "
                "from validation_env_support import hold_lock; "
                "from pathlib import Path; "
                "fd = hold_lock(Path(sys.argv[2]), exclusive=False); "
                "assert fd is not None; "
                "Path(sys.argv[2], 'ready').touch(); time.sleep(60)"
            )
            process = subprocess.Popen(
                [sys.executable, "-c", source, str(ROOT / "scripts/lib"), str(path)],
                stderr=subprocess.PIPE,
                text=True,
            )
            shared = None
            try:
                deadline = time.monotonic() + 10
                while not (path / "ready").exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("shared lock holder did not become ready")
                    time.sleep(0.01)
                self.assertTrue((path / "ready").exists())
                shared = ve.hold_lock(path, exclusive=False)
                self.assertIsNotNone(shared)
                self.assertIsNone(ve.hold_lock(path, exclusive=True))
            finally:
                process.kill()
                process.communicate(timeout=10)
                if shared is not None:
                    os.close(shared)
            self.assertTrue(ve.lock_free(path))

    def pins(self) -> dict[str, str]:
        text = ve.LOCK.read_text(encoding="utf-8")
        return {
            m.group(1).lower(): m.group(2)
            for m in re.finditer(r"^([A-Za-z0-9_.-]+)==(\S+) \\$", text, re.MULTILINE)
        }

    def test_every_locked_requirement_carries_a_hash(self) -> None:
        text = ve.LOCK.read_text(encoding="utf-8")
        blocks = [
            b for b in re.split(r"\n(?=[a-z0-9])", text) if re.match(r"[a-z0-9]", b)
        ]
        self.assertGreater(len(blocks), 5)
        for block in blocks:
            self.assertIn("--hash=sha256:", block, block.splitlines()[0])

    def test_the_lock_agrees_with_the_repository_pins(self) -> None:
        sys.path.insert(0, str(ROOT / "scripts/validation"))
        sys.path.insert(0, str(ROOT / "scripts/lib"))
        import profiles

        pins = self.pins()
        config = (ROOT / ".pre-commit-config.yaml").read_text(encoding="utf-8")
        ruff = re.search(r"ruff-pre-commit\s*\n\s*rev: v(\S+)", config)
        yamllint = re.search(r"yamllint\.git\s*\n\s*rev: v(\S+)", config)
        self.assertEqual(pins["pyyaml"], profiles.PYYAML_VERSION)
        self.assertEqual(pins["jsonschema"], profiles.JSONSCHEMA_VERSION)
        self.assertNotIn("detect-secrets", pins)
        self.assertEqual(pins["pre-commit"], "4.7.0")
        self.assertEqual(pins["ruff"], ruff.group(1) if ruff else None)
        self.assertEqual(pins["yamllint"], yamllint.group(1) if yamllint else None)


class Fixture(unittest.TestCase):
    def setUp(self) -> None:
        self._temp = tempfile.TemporaryDirectory()
        self.base = Path(self._temp.name)
        self.root = self.base / "main"
        self.root.mkdir()
        git(self.root, "init", "-q", "-b", "main")
        (self.root / "a.md").write_text("a\n", encoding="utf-8")
        git(self.root, "add", "a.md")
        git(self.root, "commit", "-q", "-m", "init")
        self.runs = self.base / "runs"
        self._saved = os.environ.get("VALIDATION_ENV_RUNS")
        os.environ["VALIDATION_ENV_RUNS"] = str(self.runs)

    def tearDown(self) -> None:
        if self._saved is None:
            os.environ.pop("VALIDATION_ENV_RUNS", None)
        else:
            os.environ["VALIDATION_ENV_RUNS"] = self._saved
        for path in self.base.rglob("*"):
            if path.is_dir() and not path.is_symlink():
                path.chmod(0o700)
        self._temp.cleanup()

    def fake_venv(self, workspace: str | None = None, path: Path | None = None) -> Path:
        venv = path or ve.venv_path(self.root)
        ve.private_dir(venv.parent)
        (venv / ("Scripts" if os.name == "nt" else "bin")).mkdir(parents=True)
        venv.parent.chmod(0o700)
        ve.write_marker(venv, {"workspace": workspace or ve.workspace_id(self.root)})
        return venv


class ToolsetTests(Fixture):
    def test_plans_change_nothing_without_apply(self) -> None:
        self.assertEqual(ve.install(self.root, False)["action"], "install")
        self.assertEqual(ve.remove(self.root, False)["action"], "none")
        self.assertFalse((self.root / ve.ENV_DIR).exists())

    def test_a_foreign_venv_is_refused(self) -> None:
        # Refused before the interpreter matters, wherever the test's Python lives.
        self.fake_venv("someone-else")
        for action in (
            lambda: ve.install(self.root, True),
            lambda: ve.remove(self.root, True),
        ):
            with self.assertRaises(ve.EnvError) as raised:
                action()
            self.assertEqual(raised.exception.code, "ENV_FOREIGN")
        self.assertTrue(ve.venv_path(self.root).exists())

    def test_remove_deletes_only_the_owned_venv(self) -> None:
        self.fake_venv()
        keep = self.root / ve.ENV_DIR / "notes.txt"
        keep.write_text("user file\n", encoding="utf-8")
        self.assertEqual(ve.remove(self.root, True)["action"], "remove")
        self.assertFalse(ve.venv_path(self.root).exists())
        self.assertTrue(keep.exists())

    def test_a_failed_install_restores_the_previous_venv_and_pins_its_pip_call(
        self,
    ) -> None:
        venv = self.fake_venv()
        (venv / "previous").write_text("x", encoding="utf-8")
        offline = {**ve._pip_env(), "PIP_NO_INDEX": "1"}
        shadow = self.base / "shadow"
        shadow.mkdir()
        injected = self.base / "shadow-ran"
        (shadow / "pip.py").write_text(
            f"from pathlib import Path\nPath({str(injected)!r}).touch()\n",
            encoding="utf-8",
        )
        offline["PYTHONPATH"] = str(shadow)
        calls: list[list[str]] = []
        real = ve._run_install_command

        def recording(argv, *args, **kwargs):
            calls.append(list(argv))
            return real(argv, *args, **kwargs)

        system = Path(ve.sys.executable)
        with (
            unittest.mock.patch.object(ve, "_base_interpreter", return_value=system),
            unittest.mock.patch.object(ve, "_pip_env", return_value=offline),
            unittest.mock.patch.object(ve, "_run_install_command", recording),
            self.assertRaises(ve.EnvError) as raised,
        ):
            ve.install(self.root, True, update=True)
        self.assertEqual(raised.exception.code, "ENV_INSTALL")
        self.assertFalse(injected.exists())
        self.assertTrue((venv / "previous").exists())
        entries = sorted(p.name for p in (self.root / ve.ENV_DIR).iterdir())
        self.assertEqual(entries, ["lock", "venv"])
        pip = next(c for c in calls if "pip" in c)
        self.assertEqual(["-I", "-m", "pip"], pip[1:4])
        for flag in ("--require-hashes", "--no-deps", "--only-binary=:all:"):
            self.assertIn(flag, pip)

    @unittest.skipUnless(os.name == "posix", "Linux sandbox interpreter constraint")
    def test_an_interpreter_without_its_own_tree_is_refused(self) -> None:
        with (
            unittest.mock.patch.object(
                ve.sys, "_base_executable", "/opt/py/bin/python3"
            ),
            self.assertRaises(ve.EnvError) as raised,
        ):
            ve.install(self.root, True)
        self.assertEqual(raised.exception.code, "ENV_INTERPRETER")
        self.assertFalse(ve.venv_path(self.root).exists())

    def test_a_venv_creation_failure_is_reported(self) -> None:
        real = ve._run_install_command

        def failed_venv(argv, *args, **kwargs):
            if len(argv) > 2 and argv[1:3] == ["-m", "venv"]:
                return subprocess.CompletedProcess(argv, 1, "", "synthetic failure")
            return real(argv, *args, **kwargs)

        with (
            unittest.mock.patch.object(
                ve, "_base_interpreter", return_value=Path(sys.executable)
            ),
            unittest.mock.patch.object(
                ve, "_run_install_command", side_effect=failed_venv
            ),
            self.assertRaises(ve.EnvError) as raised,
        ):
            ve.install(self.root, True)
        self.assertEqual(raised.exception.code, "ENV_INSTALL")

    def test_an_interrupted_install_is_recovered(self) -> None:
        good = self.fake_venv(path=self.root / ve.ENV_DIR / "venv.old-1234")
        marker = {"workspace": ve.workspace_id(self.root), "lock_sha256": "x"}
        ve.write_marker(good, marker)
        (good / "kept").write_text("x", encoding="utf-8")
        partial = ve.venv_path(self.root)
        partial.mkdir()
        ve.write_marker(partial, {"workspace": ve.workspace_id(self.root)})
        ve._recover(self.root)
        self.assertTrue((partial / "kept").exists())
        self.assertEqual([p.name for p in (self.root / ve.ENV_DIR).iterdir()], ["venv"])

    def test_recovery_keeps_the_good_copy_when_it_cannot_restore_it(self) -> None:
        good = self.fake_venv(path=self.root / ve.ENV_DIR / "venv.old-1234")
        marker = {"workspace": ve.workspace_id(self.root), "lock_sha256": "x"}
        ve.write_marker(good, marker)
        target = self.base / "elsewhere"
        target.mkdir()
        ve.venv_path(self.root).symlink_to(target)
        ve._recover(self.root)
        self.assertTrue(good.exists())
        self.assertTrue(target.exists())

    def test_a_stop_before_the_rename_keeps_the_previous_venv(self) -> None:
        venv = self.fake_venv()
        (venv / "previous").write_text("x", encoding="utf-8")
        real = Path.rename

        def stopped(path, target):
            if path == venv:
                raise ve._Stop
            return real(path, target)

        system = Path(ve.sys.executable)
        with (
            unittest.mock.patch.object(ve, "_base_interpreter", return_value=system),
            unittest.mock.patch.object(Path, "rename", stopped),
            self.assertRaises(ve.EnvError) as raised,
        ):
            ve.install(self.root, True, update=True)
        self.assertEqual(raised.exception.code, "ENV_STOPPED")
        self.assertTrue((venv / "previous").exists())

    @unittest.skipUnless(hasattr(signal, "SIGHUP"), "POSIX SIGHUP behavior")
    def test_ignored_signals_stay_ignored(self) -> None:
        previous = signal.signal(signal.SIGHUP, signal.SIG_IGN)
        try:
            with ve._stoppable():
                self.assertIs(signal.getsignal(signal.SIGHUP), signal.SIG_IGN)
                self.assertIs(signal.getsignal(signal.SIGTERM), ve._raise_stop)
        finally:
            signal.signal(signal.SIGHUP, previous)

    def test_a_broken_tool_does_not_match_the_lock(self) -> None:
        venv = self.fake_venv()
        marker = {
            "workspace": ve.workspace_id(self.root),
            "lock_sha256": ve._sha256(ve.LOCK),
        }
        ve.write_marker(venv, marker)
        script = (
            venv
            / ("Scripts" if os.name == "nt" else "bin")
            / ("pre-commit.exe" if os.name == "nt" else "pre-commit")
        )
        script.write_text("#!/nonexistent/python\n", encoding="utf-8")
        script.chmod(0o755)
        state = ve.env_state(self.root, runner=ve._run_install_command)
        self.assertIsNone(state["tools"]["pre-commit"])
        self.assertFalse(state["matches_lock"])

    def test_pip_ignores_user_configuration_and_caches(self) -> None:
        with unittest.mock.patch.dict(
            os.environ, {"PIP_INDEX_URL": "http://x.invalid"}
        ):
            env = ve._pip_env()
        self.assertNotIn("PIP_INDEX_URL", env)
        self.assertEqual(env["PIP_CONFIG_FILE"], os.devnull)
        self.assertEqual(env["PIP_NO_CACHE_DIR"], "1")

    @unittest.skipUnless(os.name == "posix", "Windows isolation unavailable")
    def test_a_run_needs_the_installed_toolset(self) -> None:
        with self.assertRaises(ve.EnvError) as raised:
            ve.run(self.root, "fast", "HEAD", False, 60)
        self.assertEqual(raised.exception.code, "ENV_TOOLSET")
        self.assertFalse(self.runs.exists())

    def test_an_ambient_git_dir_cannot_redirect_the_workspace(self) -> None:
        other = self.base / "other"
        other.mkdir()
        git(other, "init", "-q")
        with unittest.mock.patch.dict(os.environ, {"GIT_DIR": str(other / ".git")}):
            self.assertEqual(ve.main_root(self.root), self.root)

    @unittest.skipUnless(os.name == "posix", "POSIX private mode semantics")
    def test_a_shared_run_base_must_be_private(self) -> None:
        base = ve.runs_base()
        base.mkdir(parents=True)
        base.chmod(0o777)
        with self.assertRaises(ve.EnvError) as raised:
            ve._new_run(self.root, "0" * 40)
        self.assertEqual(raised.exception.code, "ENV_UNSAFE")


class SandboxShapeTests(unittest.TestCase):
    def command(self, venv: PurePosixPath | None) -> list[str]:
        with unittest.mock.patch.object(
            ve.shutil, "which", return_value="/usr/bin/bwrap"
        ):
            return ve.sandbox_command(PurePosixPath("/tmp/clone"), venv, ["true"])

    def test_the_sandbox_binds_no_host_home_socket_or_network(self) -> None:
        command = self.command(None)
        for flag in ("--unshare-all", "--clearenv", "--die-with-parent"):
            self.assertIn(flag, command)
        self.assertEqual(command[command.index("--remount-ro") + 1], "/")
        binds = {
            command[i + 1]
            for i, a in enumerate(command)
            if a in ("--bind", "--ro-bind")
        }
        allowed = {"/usr", "/tmp/clone", "/bin", "/sbin", "/lib", "/lib32", "/lib64"}
        self.assertTrue(binds <= allowed, binds)
        etc = {command[i + 1] for i, a in enumerate(command) if a == "--ro-bind-try"}
        self.assertNotIn("/etc", etc)
        self.assertFalse({"/etc/environment", "/etc/profile.d", "/etc/pip.conf"} & etc)
        tmpfs = {command[i + 1] for i, a in enumerate(command) if a == "--tmpfs"}
        self.assertEqual(tmpfs, {"/tmp", "/home"})

    def test_the_toolset_is_the_only_extra_bind_and_is_read_only(self) -> None:
        venv = PurePosixPath("/srv/ws/.workspace-env/venv")
        command = self.command(venv)
        bound = [
            (a, b)
            for a, b in itertools.pairwise(command)
            if b == str(venv) and a.startswith("--")
        ]
        self.assertEqual(bound, [("--ro-bind", str(venv))])
        rw = [command[i + 1] for i, a in enumerate(command) if a == "--bind"]
        self.assertEqual(rw, ["/tmp/clone"])

    @unittest.skipUnless(os.name == "posix", "Linux sandbox interpreter")
    def test_a_python_outside_usr_adds_only_its_bin_and_lib(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            top = Path(directory).resolve()
            tree, venv = top / "real/.local", top / "venv"
            for path in (tree / "bin/python3.14", tree / "lib/python3.14/os.py"):
                path.parent.mkdir(parents=True)
                path.touch()
            (tree / "share").mkdir()
            (venv / "bin").mkdir(parents=True)
            (venv / "bin/python3").symlink_to(tree / "bin/python3.14")
            command = self.command(venv)
            shown = [
                command[i : i + 3]
                for i, part in enumerate(command)
                if part.endswith("bind") and command[i + 1].startswith(str(top))
            ]
            expected = [
                ["--ro-bind", str(path), str(path)]
                for path in (venv, tree / "bin", tree / "lib")
            ]
            self.assertEqual(expected, shown)
            # A prefix that holds the home is refused, also through a link.
            (top / "link").symlink_to(tree)
            with (
                unittest.mock.patch.object(Path, "home", return_value=top / "link"),
                self.assertRaises(ve.EnvError) as raised,
            ):
                self.command(venv)
            self.assertEqual(raised.exception.code, "ENV_INTERPRETER")


class CleanupTests(Fixture):
    def test_kept_output_holds_disk_reservation_until_explicit_cleanup(self) -> None:
        pool = self.base / "admission"

        def completed(_command, log, _lease):
            log.write_text("completed\n", encoding="utf-8")
            return 0

        with (
            unittest.mock.patch.object(ve, "pool_path", return_value=pool),
            unittest.mock.patch.object(ve, "_execute", side_effect=completed),
        ):
            result = ve._sandboxed(self.root, "HEAD", True, 30, ["true"], False)
            kept = Path(result["kept"])
            self.assertTrue(kept.is_dir())
            token = ve.read_marker(kept)["resource_token"]
            self.assertIn(
                token, json.loads((pool / "state.json").read_text())["leases"]
            )
            self.assertFalse(result["reservation_released"])
            cleanup = ve.cleanup(self.root, True)
        self.assertIn(kept.name, cleanup["removed"])
        self.assertFalse(kept.exists())
        self.assertNotIn(token, json.loads((pool / "state.json").read_text())["leases"])

    def test_interrupted_marker_write_preserves_the_previous_complete_owner(
        self,
    ) -> None:
        run = self.base / "run"
        run.mkdir()
        previous = {"workspace": ve.workspace_id(self.root), "token": "previous"}
        ve.write_marker(run, previous)
        real = Path.write_text

        def interrupted(path, text, *args, **kwargs):
            if path.parent == run:
                real(path, "{", encoding="utf-8")
                raise OSError("interrupted owner write")
            return real(path, text, *args, **kwargs)

        with (
            unittest.mock.patch.object(Path, "write_text", interrupted),
            self.assertRaises(OSError),
        ):
            ve.write_marker(run, {**previous, "token": "replacement"})
        self.assertEqual(ve.read_marker(run), previous)

    def test_invalid_timeout_is_refused_before_creating_a_run(self) -> None:
        for timeout in (float("nan"), float("inf"), 0, -1, 3601):
            with (
                self.subTest(timeout=timeout),
                unittest.mock.patch.object(
                    ve,
                    "_new_run",
                    side_effect=ve.EnvError("TEST_STARTUP", "startup reached"),
                ) as create,
            ):
                with self.assertRaises(ve.EnvError):
                    ve._sandboxed(self.root, "HEAD", False, timeout, ["true"], False)
                create.assert_not_called()

    def test_cleanup_removes_only_this_workspaces_orphans(self) -> None:
        base = ve.private_dir(ve.runs_base())
        mine = ve.workspace_id(self.root)
        for name, owner in (("dead", mine), ("foreign", "other")):
            (base / name).mkdir()
            ve.write_marker(base / name, {"workspace": owner, "pid": 1})
        (base / "unmarked").mkdir()
        plan = ve.cleanup(self.root, False)
        self.assertEqual((plan["orphans"], plan["removed"]), (["dead"], []))
        self.assertEqual(ve.cleanup(self.root, True)["removed"], ["dead"])
        self.assertEqual(
            sorted(p.name for p in base.iterdir()), ["foreign", "unmarked"]
        )

    def test_removal_never_follows_a_link_out_of_the_run(self) -> None:
        base = ve.private_dir(ve.runs_base())
        run = base / "run"
        run.mkdir()
        ve.write_marker(run, {"workspace": ve.workspace_id(self.root)})
        victim = self.base / "victim"
        victim.write_text("keep\n", encoding="utf-8")
        victim.chmod(0o640)
        trap = run / "clone" / "trap"
        trap.mkdir(parents=True)
        (trap / "link").symlink_to(victim)
        trap.chmod(0o555)
        self.assertTrue(ve.remove_owned(run, ve.workspace_id(self.root)))
        self.assertEqual(victim.stat().st_mode & 0o777, 0o640)
        self.assertEqual(victim.read_text(encoding="utf-8"), "keep\n")

    def test_removal_survives_an_unreadable_directory(self) -> None:
        base = ve.private_dir(ve.runs_base())
        run = base / "run"
        run.mkdir()
        ve.write_marker(run, {"workspace": ve.workspace_id(self.root)})
        hidden = run / "clone" / "a" / "hidden"
        hidden.mkdir(parents=True)
        (hidden / "f").write_text("x", encoding="utf-8")
        hidden.chmod(0)
        self.assertTrue(ve.remove_owned(run, ve.workspace_id(self.root)))
        self.assertFalse(run.exists())

    def test_observing_runs_creates_no_lock_file(self) -> None:
        base = ve.private_dir(ve.runs_base())
        run = base / "run"
        run.mkdir()
        ve.write_marker(run, {"workspace": ve.workspace_id(self.root)})
        self.assertEqual(ve.owned_runs(self.root)[0]["state"], "orphan")
        self.assertEqual([p.name for p in run.iterdir()], ["owner.json"])

    def test_removal_clears_a_read_only_tree_and_drops_the_marker_last(self) -> None:
        base = ve.private_dir(ve.runs_base())
        run = base / "run"
        run.mkdir()
        ve.write_marker(run, {"workspace": ve.workspace_id(self.root)})
        locked = run / "clone" / "locked"
        locked.mkdir(parents=True)
        (locked / "f").write_text("x", encoding="utf-8")
        locked.chmod(0o555)
        self.assertTrue(ve.remove_owned(run, ve.workspace_id(self.root)))
        self.assertFalse(run.exists())


@unittest.skipUnless(SANDBOX, "bubblewrap or mandatory user-systemd limits unavailable")
class SandboxTests(Fixture):
    def test_selftest_holds_every_boundary_with_working_controls(self) -> None:
        result = ve.selftest(self.root, "HEAD")
        self.assertTrue(result["passed"], result["failures"])
        self.assertEqual(result["probe"]["work_write"], "allowed")
        self.assertTrue(result["probe"]["stdin_is_null"])
        self.assertTrue(result["removed"])
        self.assertEqual(list(ve.runs_base().iterdir()), [])

    def test_the_clone_holds_only_the_commit_and_its_history(self) -> None:
        (self.root / ".workspace-memory").mkdir()
        (self.root / ".workspace-capture").mkdir()
        (self.root / ".env").write_text("SYNTHETIC=1\n", encoding="utf-8")
        git(self.root, "checkout", "-q", "-b", "other")
        (self.root / "other.md").write_text("o\n", encoding="utf-8")
        git(self.root, "add", "other.md")
        git(self.root, "commit", "-q", "-m", "other")
        git(self.root, "checkout", "-q", "main")
        argv = [
            "sh",
            "-c",
            "ls -A /work/repo; git -C /work/repo rev-list --all | wc -l",
        ]
        result = ve._sandboxed(self.root, "main", False, 60, argv, False)
        self.assertEqual(result["log_tail"].split(), [".git", "a.md", "1"])

    def test_the_clone_carries_only_the_published_main_ref(self) -> None:
        head = subprocess.run(
            ["git", "-C", str(self.root), "rev-parse", "HEAD"],
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
        git(self.root, "update-ref", "refs/remotes/origin/main", head)
        git(self.root, "update-ref", "refs/remotes/origin/feature", head)
        argv = ["git", "for-each-ref", "--format=%(refname)"]
        result = ve._sandboxed(self.root, "HEAD", False, 60, argv, False)
        self.assertEqual(result["log_tail"].split(), ["refs/remotes/origin/main"])

    def test_a_commit_that_is_not_a_ref_tip_can_be_validated(self) -> None:
        first = subprocess.run(
            ["git", "-C", str(self.root), "rev-parse", "HEAD"],
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
        (self.root / "b.md").write_text("b\n", encoding="utf-8")
        git(self.root, "add", "b.md")
        git(self.root, "commit", "-q", "-m", "second")
        result = ve._sandboxed(
            self.root, "HEAD~1", False, 60, ["ls", "/work/repo"], False
        )
        self.assertEqual((result["ref"], result["log_tail"].split()), (first, ["a.md"]))

    def test_a_linked_worktree_validates_its_own_head(self) -> None:
        linked = self.base / "linked"
        git(self.root, "worktree", "add", "-q", "-b", "side", str(linked))
        (linked / "b.md").write_text("b\n", encoding="utf-8")
        git(linked, "add", "b.md")
        git(linked, "commit", "-q", "-m", "side")
        head = subprocess.run(
            ["git", "-C", str(linked), "rev-parse", "HEAD"],
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
        result = ve._sandboxed(linked, "HEAD", False, 60, ["true"], False)
        self.assertEqual(result["ref"], head)

    def test_a_timed_out_run_removes_its_directory(self) -> None:
        with self.assertRaises(ve.EnvError) as raised:
            ve._sandboxed(self.root, "HEAD", False, 1, ["sleep", "30"], False)
        self.assertEqual(raised.exception.code, "ENV_TIMEOUT")
        self.assertEqual(list(ve.runs_base().iterdir()), [])

    def terminate(self, sig: int) -> dict:
        code = (
            "import importlib.util as u, json, pathlib;"
            f"spec = u.spec_from_file_location('v', {str(SCRIPT)!r});"
            "v = u.module_from_spec(spec); spec.loader.exec_module(v);"
            f"print(json.dumps(v._sandboxed(pathlib.Path({str(self.root)!r}), 'HEAD',"
            " False, 60, ['sleep', '30'], False)))"
        )
        proc = subprocess.Popen(
            [sys.executable, "-c", code], stdout=subprocess.PIPE, text=True
        )
        deadline = time.monotonic() + 20
        while not (ve.runs_base().exists() and any(ve.runs_base().iterdir())):
            self.assertLess(time.monotonic(), deadline)
            time.sleep(0.05)
        time.sleep(1)
        proc.send_signal(sig)
        out, _ = proc.communicate(timeout=30)
        return json.loads(out)

    def test_a_terminated_or_interrupted_run_removes_its_directory(self) -> None:
        for sig in (signal.SIGTERM, signal.SIGINT):
            result = self.terminate(sig)
            self.assertEqual(
                (result["exit"], result["stopped"], result["removed"]),
                (130, True, True),
            )
            self.assertEqual(list(ve.runs_base().iterdir()), [])


if __name__ == "__main__":
    unittest.main()
