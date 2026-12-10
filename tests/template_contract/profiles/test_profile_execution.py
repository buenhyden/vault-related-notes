#!/usr/bin/env python3
"""Verify the profile runner's failure aggregation and process boundaries."""

from __future__ import annotations

import sys as _sys
from pathlib import Path as _Path

_sys.path.insert(0, str(_Path(__file__).resolve().parents[3]))

import unittest
import json
import os
import signal
import subprocess
import tempfile
import threading
import time

from tests.template_contract.support.profile_support import *  # noqa: F401,F403


class ProfileExecutionTests(unittest.TestCase):
    @unittest.skipUnless(os.name == "nt", "Windows batch argument boundary")
    def test_windows_markdown_batch_does_not_execute_filename(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            script = root / "probe.cmd"
            script.write_text("@echo off\r\nexit /b 0\r\n", encoding="ascii")
            (root / "foo.cmd").write_text(
                "@echo off\r\necho PWNED>injected.txt\r\n", encoding="ascii"
            )
            (root / "x&foo&x.md").write_text("synthetic\n", encoding="utf-8")
            with open(os.devnull, "rb") as stdin:
                result = profile_owner()._run_markdownlint_command(
                    (str(script), "--", "x&foo&x.md"), root=root, stdin=stdin
                )
            self.assertEqual(1, result)
            self.assertFalse((root / "injected.txt").exists())

    @unittest.skipUnless(os.name == "nt", "Windows batch executable path")
    def test_windows_markdown_batch_accepts_safe_path(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            install = root / "Program Files (x86)"
            install.mkdir()
            script = install / "probe.cmd"
            script.write_text(
                "@echo off\r\necho synthetic\r\nexit /b 0\r\n", encoding="ascii"
            )
            with open(os.devnull, "rb") as stdin:
                result = profile_owner()._run_markdownlint_command(
                    (str(script), "--", "safe file.md"), root=root, stdin=stdin
                )
            self.assertEqual(0, result)

    @unittest.skipUnless(os.name == "nt", "Windows batch executable path")
    def test_windows_batch_accepts_parentheses_in_spaced_executable_path(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            install = root / "Program Files (x86)"
            install.mkdir()
            script = install / "probe.cmd"
            script.write_text("@echo off\r\nexit /b 0\r\n", encoding="ascii")
            with open(os.devnull, "rb") as stdin:
                result = profile_owner()._run_command(
                    (str(script), "ordinary"), root=root, stdin=stdin
                )
            self.assertEqual(0, result)

    @unittest.skipUnless(os.name == "nt", "Windows batch argument boundary")
    def test_windows_batch_argument_does_not_execute_shell_metacharacters(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            script = root / "probe.cmd"
            script.write_text("@echo off\r\nexit /b 0\r\n", encoding="ascii")
            for argument in (
                "x&echo.PWNED>injected.txt",
                "x|more",
                "%PATH%",
                "!value!",
                "a^b",
                "a(b)",
                'a"b',
                "a\nb",
            ):
                with self.subTest(argument=argument), open(os.devnull, "rb") as stdin:
                    result = profile_owner()._run_command(
                        (str(script), argument), root=root, stdin=stdin
                    )
                self.assertEqual(1, result)
            self.assertFalse((root / "injected.txt").exists())

    @unittest.skipUnless(os.name == "nt", "Windows batch argument boundary")
    def test_windows_batch_accepts_safe_arguments(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            script = root / "probe.cmd"
            script.write_text("@echo off\r\nexit /b 0\r\n", encoding="ascii")
            with open(os.devnull, "rb") as stdin:
                result = profile_owner()._run_command(
                    (str(script), "ordinary value", "한글"), root=root, stdin=stdin
                )
            self.assertEqual(0, result)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process boundary")
    def test_windows_python_leaf_outputs_unicode_with_utf8_disabled_in_parent(
        self,
    ) -> None:
        driver = (
            "import os,profiles; from pathlib import Path; "
            "stdin=open(os.devnull,'rb'); "
            "raise SystemExit(profiles._run_command("
            "('python3','-c','print(chr(0x2705))'),root=Path.cwd(),stdin=stdin))"
        )
        result = subprocess.run(
            [_sys.executable, "-c", driver],
            cwd=ROOT,
            env={
                **os.environ,
                "PYTHONPATH": str(ROOT / "scripts/validation"),
                "PYTHONUTF8": "0",
            },
            capture_output=True,
            timeout=20,
            check=False,
        )
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual("✅", result.stdout.decode("utf-8").strip())

    @unittest.skipUnless(os.name == "nt", "Windows-specific process boundary")
    def test_windows_job_assigns_process_before_its_first_instruction(self) -> None:
        profile_owner()
        import ctypes
        from ctypes import wintypes
        import windows_job

        kernel = windows_job._kernel()
        job = kernel.CreateJobObjectW(None, None)
        self.assertTrue(job)
        try:
            script = (
                "import ctypes,sys,time; from ctypes import wintypes; "
                "k=ctypes.WinDLL('kernel32',use_last_error=True); "
                "k.GetCurrentProcess.restype=wintypes.HANDLE; "
                "k.IsProcessInJob.argtypes=(wintypes.HANDLE,wintypes.HANDLE,"
                "ctypes.POINTER(wintypes.BOOL)); "
                "inside=wintypes.BOOL(); "
                "ok=k.IsProcessInJob(k.GetCurrentProcess(),None,ctypes.byref(inside)); "
                "time.sleep(0.5); sys.exit(0 if ok and inside.value else 1)"
            )
            with open(os.devnull, "rb") as stdin:
                process = windows_job._spawn_in_job(
                    kernel,
                    job,
                    (_sys.executable, "-c", script),
                    root=ROOT,
                    stdin=stdin,
                    stdout=None,
                    stderr=None,
                )
                try:
                    kernel.IsProcessInJob.argtypes = (
                        wintypes.HANDLE,
                        wintypes.HANDLE,
                        ctypes.POINTER(wintypes.BOOL),
                    )
                    member = wintypes.BOOL()
                    self.assertTrue(
                        kernel.IsProcessInJob(process.handle, job, ctypes.byref(member))
                    )
                    self.assertTrue(member.value)
                    self.assertEqual(0, process.wait(timeout=10))
                finally:
                    process.close()
        finally:
            kernel.CloseHandle(job)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process boundary")
    def test_windows_job_preserves_input_arguments_and_exit_status(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            source = root / "input.txt"
            source.write_text("synthetic-input\n", encoding="utf-8")
            arguments = ["", "space value", "한글", 'a"b', "trailing\\", "&|%!"]
            child = (
                "import json,sys; "
                "print(json.dumps({'input': sys.stdin.read(), 'args': sys.argv[1:]})); "
                "sys.exit(23)"
            )
            driver = (
                "import json, profiles, sys; from pathlib import Path; "
                "stdin = open(sys.argv[1], 'rb'); "
                "args = json.loads(sys.argv[3]); "
                "raise SystemExit(profiles._run_command("
                "(sys.executable, '-c', sys.argv[2], *args), root=Path.cwd(), stdin=stdin))"
            )
            result = subprocess.run(
                [
                    _sys.executable,
                    "-c",
                    driver,
                    str(source),
                    child,
                    json.dumps(arguments),
                ],
                cwd=ROOT,
                env={
                    **os.environ,
                    "PYTHONPATH": str(ROOT / "scripts/validation"),
                    "PYTHONUTF8": "1",
                },
                capture_output=True,
                text=True,
                encoding="utf-8",
                timeout=20,
                check=False,
            )
            self.assertEqual(23, result.returncode, result.stderr)
            self.assertEqual(
                {"input": "synthetic-input\n", "args": arguments},
                json.loads(result.stdout),
            )

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_job_rejects_unobserved_descendant(self) -> None:
        profile_owner()
        import windows_job

        command = (
            _sys.executable,
            "-c",
            "import subprocess,sys,time; "
            "subprocess.Popen([sys.executable,'-c','import time; time.sleep(60)']); "
            "time.sleep(0.5)",
        )
        with (
            open(os.devnull, "rb") as stdin,
            mock.patch.object(windows_job._JobMonitor, "_record"),
            self.assertRaisesRegex(RuntimeError, "confirm.*job process"),
        ):
            windows_job.run(command, root=ROOT, stdin=stdin)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_job_termination_failure_is_not_reported_as_success(self) -> None:
        profile_owner()
        import windows_job

        kernel = mock.MagicMock()
        kernel.CreateJobObjectW.return_value = 1
        kernel.SetInformationJobObject.return_value = True
        kernel.TerminateJobObject.return_value = False
        kernel.CloseHandle.return_value = True
        process = mock.MagicMock()
        process.wait.side_effect = [subprocess.TimeoutExpired("child", 1), 0]
        with (
            open(os.devnull, "rb") as stdin,
            mock.patch.object(windows_job, "_kernel", return_value=kernel),
            mock.patch.object(windows_job, "_spawn_in_job", return_value=process),
            mock.patch.object(windows_job, "_JobMonitor"),
            self.assertRaises(OSError),
        ):
            windows_job.run(("test-command",), root=ROOT, stdin=stdin, timeout=1)
        kernel.TerminateJobObject.assert_called_once()
        kernel.CloseHandle.assert_called_once()

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_job_refuses_to_launch_when_assignment_fails(self) -> None:
        profile_owner()
        import windows_job

        with (
            open(os.devnull, "rb") as stdin,
            mock.patch.object(windows_job, "_JobMonitor"),
            mock.patch.object(
                windows_job, "_spawn_in_job", side_effect=OSError("assignment failed")
            ),
            mock.patch.object(windows_job.subprocess, "Popen") as fallback,
        ):
            status = windows_job.run(("untrusted-command",), root=ROOT, stdin=stdin)
        self.assertEqual(1, status)
        fallback.assert_not_called()

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_job_redacts_launch_failure(self) -> None:
        profile_owner()
        import windows_job

        stderr = io.StringIO()
        with (
            open(os.devnull, "rb") as stdin,
            mock.patch.object(windows_job, "_JobMonitor"),
            mock.patch.object(
                windows_job, "_spawn_in_job", side_effect=OSError("sensitive detail")
            ),
            contextlib.redirect_stderr(stderr),
        ):
            status = windows_job.run(("missing-command",), root=ROOT, stdin=stdin)
        self.assertEqual(1, status)
        self.assertEqual(
            "ERROR: validation command could not be started.\n", stderr.getvalue()
        )

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_job_refuses_to_launch_when_limit_setup_fails(self) -> None:
        profile_owner()
        import windows_job

        kernel = mock.MagicMock()
        kernel.CreateJobObjectW.return_value = 1
        kernel.SetInformationJobObject.return_value = False
        kernel.CloseHandle.return_value = True
        with (
            open(os.devnull, "rb") as stdin,
            mock.patch.object(windows_job, "_kernel", return_value=kernel),
            mock.patch.object(windows_job, "_spawn_in_job") as launch,
            self.assertRaises(OSError),
        ):
            windows_job.run(("untrusted-command",), root=ROOT, stdin=stdin)
        launch.assert_not_called()

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_job_waits_for_children_and_grandchildren(self) -> None:
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
        kernel.WaitForSingleObject.restype = wintypes.DWORD
        kernel.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            marker, release = root / "pids", root / "release"
            child_script = (
                "import os,subprocess,sys,time; from pathlib import Path; "
                "child=subprocess.Popen([sys.executable,'-c','import time; time.sleep(60)']); "
                "p=Path(sys.argv[1]); p.with_suffix('.tmp').write_text(f'{os.getpid()} {child.pid}'); "
                "p.with_suffix('.tmp').replace(p); time.sleep(60)"
            )
            parent_script = (
                "import subprocess,sys,time; from pathlib import Path; "
                "subprocess.Popen([sys.executable,'-c',sys.argv[1],sys.argv[2]]); "
                "p=Path(sys.argv[3]); exec('while not p.exists():\\n time.sleep(0.01)')"
            )
            outcomes = []

            def run():
                try:
                    with open(os.devnull, "rb") as stdin:
                        outcomes.append(
                            profile_owner()._run_command(
                                (
                                    _sys.executable,
                                    "-c",
                                    parent_script,
                                    child_script,
                                    str(marker),
                                    str(release),
                                ),
                                root=ROOT,
                                stdin=stdin,
                            )
                        )
                except BaseException as error:
                    outcomes.append(error)

            worker = threading.Thread(target=run, daemon=True)
            worker.start()
            handles = []
            try:
                deadline = time.monotonic() + 10
                while (
                    not marker.exists()
                    and worker.is_alive()
                    and time.monotonic() < deadline
                ):
                    time.sleep(0.01)
                self.assertTrue(marker.exists(), str(outcomes))
                for pid in marker.read_text().split():
                    handle = kernel.OpenProcess(0x00100001, False, int(pid))
                    self.assertTrue(handle)
                    handles.append(handle)
                release.touch()
                worker.join(timeout=15)
                self.assertFalse(worker.is_alive())
                self.assertEqual([0], outcomes)
                for handle in handles:
                    self.assertEqual(0, kernel.WaitForSingleObject(handle, 0))
            finally:
                release.touch()
                worker.join(timeout=15)
                for handle in handles:
                    if kernel.WaitForSingleObject(handle, 0) != 0:
                        kernel.TerminateProcess(handle, 1)
                        kernel.WaitForSingleObject(handle, 5000)
                    kernel.CloseHandle(handle)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_creator_dies_after_native_creation_before_return(self) -> None:
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
        kernel.WaitForSingleObject.restype = wintypes.DWORD
        kernel.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        driver = """
import ctypes, os, sys
from ctypes import wintypes
from pathlib import Path
import windows_job

k = windows_job._kernel()
k.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
k.OpenProcess.restype = wintypes.HANDLE
k.DuplicateHandle.argtypes = (wintypes.HANDLE, wintypes.HANDLE, wintypes.HANDLE, ctypes.POINTER(wintypes.HANDLE), wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
k.DuplicateHandle.restype = wintypes.BOOL
k.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
real_create = k.CreateProcessW

class CreateAndDie:
    def __call__(self, *args):
        ok = real_create(*args)
        if not ok:
            return ok
        info = ctypes.cast(args[-1], ctypes.POINTER(windows_job._ProcessInfo)).contents
        receiver = k.OpenProcess(0x40, False, int(sys.argv[2]))
        if not receiver:
            raise ctypes.WinError(ctypes.get_last_error())
        duplicate = wintypes.HANDLE()
        if not k.DuplicateHandle(k.GetCurrentProcess(), info.process, receiver, ctypes.byref(duplicate), 0, False, 2):
            raise ctypes.WinError(ctypes.get_last_error())
        Path(sys.argv[1]).write_text(str(duplicate.value), encoding="ascii")
        k.TerminateProcess(k.GetCurrentProcess(), 73)
        raise RuntimeError("termination did not complete")

k.CreateProcessW = CreateAndDie()
windows_job._kernel = lambda: k
with open(os.devnull, "rb") as stdin:
    windows_job.run((sys.executable, "-c", "import time; time.sleep(60)"), root=Path.cwd(), stdin=stdin)
"""
        with tempfile.TemporaryDirectory() as directory:
            marker = _Path(directory) / "handle"
            process = subprocess.Popen(
                [_sys.executable, "-c", driver, str(marker), str(os.getpid())],
                cwd=ROOT,
                env={**os.environ, "PYTHONPATH": str(ROOT / "scripts/lib")},
            )
            child = None
            try:
                self.assertEqual(73, process.wait(timeout=15))
                self.assertTrue(
                    marker.exists(), "created process handle not transferred"
                )
                child = wintypes.HANDLE(int(marker.read_text(encoding="ascii")))
                self.assertEqual(0, kernel.WaitForSingleObject(child, 5000))
            finally:
                if process.poll() is None:
                    process.kill()
                    process.wait(timeout=10)
                if child:
                    if kernel.WaitForSingleObject(child, 0) != 0:
                        kernel.TerminateProcess(child, 1)
                        kernel.WaitForSingleObject(child, 5000)
                    kernel.CloseHandle(child)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_killed_runner_cannot_leave_descendant(self) -> None:
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
        kernel.WaitForSingleObject.restype = wintypes.DWORD
        kernel.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            marker = root / "child.pid"
            command = (
                "import subprocess, sys; from pathlib import Path; "
                "child = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)']); "
                "p = Path(sys.argv[1]); p.with_suffix('.tmp').write_text(str(child.pid)); "
                "p.with_suffix('.tmp').replace(p); child.wait()"
            )
            driver = (
                "import os, profiles, sys; from pathlib import Path; "
                "stdin = open(os.devnull, 'rb'); "
                "profiles._run_command((sys.executable, '-c', sys.argv[1], sys.argv[2]), "
                "root=Path.cwd(), stdin=stdin)"
            )
            process = subprocess.Popen(
                [_sys.executable, "-c", driver, command, str(marker)],
                cwd=ROOT,
                env={**os.environ, "PYTHONPATH": str(ROOT / "scripts/validation")},
            )
            child = None
            try:
                deadline = time.monotonic() + 10
                while not marker.exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("child process did not start")
                    time.sleep(0.01)
                self.assertTrue(marker.exists())
                child = kernel.OpenProcess(0x00100001, False, int(marker.read_text()))
                self.assertTrue(child, "could not open owned child process")
                process.kill()
                process.wait(timeout=10)
                self.assertEqual(0, kernel.WaitForSingleObject(child, 5000))
            finally:
                if process.poll() is None:
                    process.kill()
                    process.wait(timeout=10)
                if child:
                    if kernel.WaitForSingleObject(child, 0) != 0:
                        kernel.TerminateProcess(child, 1)
                        kernel.WaitForSingleObject(child, 5000)
                    kernel.CloseHandle(child)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_exited_parent_cannot_leave_descendant(self) -> None:
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
        kernel.WaitForSingleObject.restype = wintypes.DWORD
        kernel.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            marker, release = root / "child.pid", root / "release"
            script = (
                "import subprocess, sys, time; from pathlib import Path; "
                "child = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)']); "
                "p = Path(sys.argv[1]); p.with_suffix('.tmp').write_text(str(child.pid)); "
                "p.with_suffix('.tmp').replace(p); "
                "release = Path(sys.argv[2]); "
                "exec('while not release.exists():\\n time.sleep(0.01)')"
            )
            outcomes = []

            def run() -> None:
                try:
                    with open(os.devnull, "rb") as stdin:
                        outcomes.append(
                            profile_owner()._run_command(
                                (
                                    _sys.executable,
                                    "-c",
                                    script,
                                    str(marker),
                                    str(release),
                                ),
                                root=ROOT,
                                stdin=stdin,
                            )
                        )
                except BaseException as error:
                    outcomes.append(error)

            worker = threading.Thread(target=run, daemon=True)
            worker.start()
            child = None
            try:
                deadline = time.monotonic() + 10
                while not marker.exists() and worker.is_alive():
                    if time.monotonic() >= deadline:
                        self.fail("child process did not start")
                    time.sleep(0.01)
                self.assertTrue(marker.exists(), str(outcomes))
                child = kernel.OpenProcess(0x00100001, False, int(marker.read_text()))
                self.assertTrue(child, "could not open owned child process")
                release.touch()
                worker.join(timeout=10)
                self.assertFalse(worker.is_alive(), "validator did not finish")
                self.assertEqual([0], outcomes)
                self.assertEqual(0, kernel.WaitForSingleObject(child, 0))
            finally:
                release.touch()
                worker.join(timeout=10)
                if child:
                    if kernel.WaitForSingleObject(child, 0) != 0:
                        kernel.TerminateProcess(child, 1)
                        kernel.WaitForSingleObject(child, 5000)
                    kernel.CloseHandle(child)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_process_tree_cleanup_failure_is_reported(self) -> None:
        owner = profile_owner()
        process = subprocess.Popen(
            [_sys.executable, "-c", "import time; time.sleep(60)"]
        )
        try:
            with mock.patch.object(
                owner.subprocess,
                "run",
                return_value=subprocess.CompletedProcess(["taskkill"], 1),
            ):
                with self.assertRaisesRegex(
                    RuntimeError, "Could not stop the process tree"
                ):
                    owner._stop_process_group(process)
            self.assertIsNotNone(process.poll())
        finally:
            if process.poll() is None:
                process.kill()
                process.wait(timeout=10)

    @unittest.skipUnless(os.name == "nt", "Windows-specific process cleanup")
    def test_windows_cancellation_stops_descendant_process(self) -> None:
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
        kernel.WaitForSingleObject.restype = wintypes.DWORD
        kernel.TerminateProcess.argtypes = (wintypes.HANDLE, wintypes.UINT)
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        with tempfile.TemporaryDirectory() as directory:
            marker = _Path(directory) / "child.pid"
            script = (
                "import subprocess, sys; from pathlib import Path; "
                "child = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)']); "
                "Path(sys.argv[1]).write_text(str(child.pid)); child.wait()"
            )
            process = subprocess.Popen([_sys.executable, "-c", script, str(marker)])
            child = None
            try:
                deadline = time.monotonic() + 10
                while not marker.exists() and process.poll() is None:
                    if time.monotonic() >= deadline:
                        self.fail("child process did not start")
                    time.sleep(0.01)
                self.assertTrue(marker.exists())
                child = kernel.OpenProcess(0x00100001, False, int(marker.read_text()))
                self.assertTrue(child, "could not open owned child process")
                profile_owner()._stop_process_group(process)
                self.assertEqual(0, kernel.WaitForSingleObject(child, 5000))
            finally:
                if process.poll() is None:
                    process.kill()
                    process.wait(timeout=10)
                if child:
                    if kernel.WaitForSingleObject(child, 0) != 0:
                        kernel.TerminateProcess(child, 1)
                        kernel.WaitForSingleObject(child, 5000)
                    kernel.CloseHandle(child)

    @unittest.skipUnless(os.name == "posix", "POSIX SIGTERM process-group semantics")
    def test_direct_command_sigterm_cleans_descendants_and_reports_cancelled(
        self,
    ) -> None:
        """Shared callers without the changed CLI still own their child tools."""
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            marker = root / "processes.json"
            validator = (
                "import json, os, subprocess, sys\n"
                "from pathlib import Path\n"
                "child = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)'])\n"
                "marker = Path(sys.argv[1])\n"
                "pending = marker.with_suffix('.tmp')\n"
                "pending.write_text(json.dumps({'leader': os.getpid(), 'child': child.pid}))\n"
                "pending.replace(marker)\n"
                "child.wait()\n"
            )
            driver = (
                "import os, profiles, sys\n"
                "from pathlib import Path\n"
                "with open(os.devnull, 'rb') as stdin:\n"
                "    raise SystemExit(profiles._run_command((sys.executable, '-c', sys.argv[1], sys.argv[2]), root=Path.cwd(), stdin=stdin))\n"
            )
            process = subprocess.Popen(
                [_sys.executable, "-c", driver, validator, str(marker)],
                cwd=root,
                env={
                    **os.environ,
                    "PYTHONPATH": str(ROOT / "scripts/validation"),
                },
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
                text=True,
                start_new_session=True,
            )
            record = None
            try:
                deadline = time.monotonic() + 5
                while not marker.exists() and time.monotonic() < deadline:
                    if process.poll() is not None:
                        break
                    time.sleep(0.02)
                self.assertTrue(marker.exists(), "shared command did not start")
                record = json.loads(marker.read_text())
                os.kill(process.pid, signal.SIGTERM)
                self.assertEqual(143, process.wait(timeout=6))
                _, errors = process.communicate(timeout=6)
                self.assertIn("CANCELLED:", errors)
                for name in ("leader", "child"):
                    stat = _Path(f"/proc/{record[name]}/stat")
                    self.assertFalse(
                        stat.exists() and stat.read_text().split()[2] != "Z",
                        f"cancelled shared command {name} remains running",
                    )
            finally:
                if process.poll() is None:
                    process.kill()
                    process.wait(timeout=5)
                if record is not None:
                    for name in ("child", "leader"):
                        try:
                            os.kill(record[name], signal.SIGKILL)
                        except ProcessLookupError:
                            pass
                process.communicate(timeout=3)

    def test_document_members_share_one_scope_and_preserve_failed_outcomes(
        self,
    ) -> None:
        import document_scope

        owner = profile_owner()
        members = (
            "document-contract-all",
            "cross-links",
            "document-relations",
            "lifecycle-corpus",
            "lifecycle-transitions",
        )
        entered = []
        observed = []

        @contextlib.contextmanager
        def scope(root, paths, *, base=None):
            entered.append((root, paths, base))
            yield

        def run(member, *, root, base=None):
            observed.append(member)
            return 1 if member == "cross-links" else 0

        with (
            mock.patch.object(document_scope, "document_scope", scope),
            mock.patch.object(document_scope, "run_document_member", run),
            mock.patch.object(owner, "_report_unexecuted"),
        ):
            result = owner.run_selected_members(
                members,
                base="fixture",
                revision_base="fixture",
                document_paths=("docs/fixture.md",),
            )
        self.assertEqual(1, result)
        self.assertEqual(1, len(entered))
        self.assertEqual(list(members), observed)
        self.assertEqual(("docs/fixture.md",), entered[0][1])
        self.assertEqual("fixture", entered[0][2])

    def test_unavailable_document_index_is_error_not_empty_success(self) -> None:
        import document_scope

        owner = profile_owner()

        @contextlib.contextmanager
        def unavailable(*args, **kwargs):
            raise ValueError("unsafe input")
            yield

        with mock.patch.object(document_scope, "document_scope", unavailable):
            self.assertEqual(
                1,
                owner.run_selected_members(
                    ("cross-links",),
                    document_paths=("../outside",),
                ),
            )

    def test_observer_reports_failed_leaf_and_never_reports_unexecuted_leaf(
        self,
    ) -> None:
        owner = profile_owner()
        first, second = "document-relations", "cross-links"
        runner = mock.Mock(return_value=7)
        observer = mock.Mock()
        with mock.patch.object(owner, "monotonic", side_effect=[2.0, 2.25]):
            result = owner.run_selected_members(
                (first, second),
                profile="fast",
                member_runner=runner,
                after_member=observer,
            )
        self.assertEqual(1, result)
        runner.assert_called_once()
        observer.assert_called_once_with(first, 7, 0.25)

    def test_selected_leaf_that_loses_its_tool_cannot_pass(self) -> None:
        owner = profile_owner()
        member = "tracked-markdown-lint"
        for profile, expected in (("changed", 1), ("fast", 0)):
            with self.subTest(profile=profile):
                output = io.StringIO()
                with (
                    mock.patch.object(
                        owner.shutil, "which", return_value="/fixture/markdownlint-cli2"
                    ) as which,
                    contextlib.redirect_stdout(output),
                ):
                    self.assertEqual(0, owner.check_selected_prerequisites((member,)))

                    def remove_tool(_member):
                        which.return_value = None

                    status = owner.run_selected_members(
                        (member,), profile=profile, before_member=remove_tool
                    )
                self.assertIn("did not run", output.getvalue())
                self.assertEqual(expected, status, output.getvalue())

    def test_only_hosted_transitions_receive_the_revision_baseline(self) -> None:
        owner = profile_owner()
        with mock.patch.object(owner, "_run_command", return_value=0) as runner:
            for revision_base, arguments in (
                (None, ()),
                ("b" * 40, ("--base", "b" * 40)),
            ):
                with self.subTest(revision_base=revision_base):
                    result = owner.run_selected_members(
                        ("lifecycle-transitions",),
                        base="a" * 40,
                        revision_base=revision_base,
                    )
                    self.assertEqual(0, result)
                    self.assertEqual(
                        ("python3", "scripts/validation/transitions.py", *arguments),
                        runner.call_args.args[0],
                    )

    def test_actions_public_documents_selector_propagates_link_scan_failure(
        self,
    ) -> None:
        from scripts.validation import documents

        output = io.StringIO()
        with (
            mock.patch.dict(os.environ, {"GITHUB_ACTIONS": "true"}),
            mock.patch.object(
                documents, "_validate_cross_links", return_value=7
            ) as scan,
            contextlib.redirect_stdout(output),
            contextlib.redirect_stderr(output),
        ):
            status = documents.main(["cross-links"])
        self.assertEqual(7, status)
        scan.assert_called_once_with()

    def test_actions_direct_document_link_command_runs(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = _Path(directory)
            (root / "README.md").write_text("# synthetic confined source\n")
            registry = root / "docs/99.templates/registry.json"
            registry.parent.mkdir(parents=True)
            registry.write_text("{}\n")
            result = subprocess.run(
                [
                    _sys.executable,
                    "-c",
                    "from types import SimpleNamespace; "
                    "import documents; "
                    "documents.load_registry = lambda *_a, **_k: "
                    "(SimpleNamespace(profiles=()), []); "
                    "raise SystemExit(documents.main(['cross-links']))",
                ],
                cwd=root,
                env={
                    **os.environ,
                    "GITHUB_ACTIONS": "true",
                    "PROJECT_TEMPLATE_ROOT": str(root),
                    "PYTHONPATH": str(ROOT / "scripts/validation"),
                },
                capture_output=True,
                text=True,
                check=False,
            )
        self.assertEqual(0, result.returncode, result.stdout + result.stderr)
        self.assertIn("Cross-Link Validation", result.stdout)

    def test_actions_profiles_include_cross_links(self) -> None:
        owner = profile_owner()
        with (
            mock.patch.dict(os.environ, {"GITHUB_ACTIONS": "true"}),
            mock.patch.object(owner, "_run_command", return_value=0) as execute,
            open(os.devnull, "rb") as stdin,
            contextlib.redirect_stdout(io.StringIO()),
        ):
            self.assertEqual(0, owner.run_member("cross-links", root=ROOT, stdin=stdin))
            execute.assert_called_once()
            self.assertFalse(
                any(
                    name == "cross-links"
                    for name, _outcome, _reason in owner._unexecuted_members(
                        owner.PROFILES["full"], root=ROOT
                    )
                )
            )
            for profile in ("full", "release", "task"):
                seen = []
                status = owner.run_profile(
                    profile,
                    member_runner=lambda member, **_kwargs: seen.append(member) or 0,
                )
                self.assertEqual(0, status)
                self.assertIn("cross-links", seen)

    def test_template_test_members_require_valid_template_identity(self) -> None:
        import json

        owner = profile_owner()
        for member in (
            "contract-tests",
            "document-lifecycle-tests",
            "template-distribution",
        ):
            for mode in ("template", "derived", "invalid", "missing"):
                with (
                    self.subTest(member=member, mode=mode),
                    tempfile.TemporaryDirectory() as directory,
                ):
                    root = Path(directory)
                    if mode != "missing":
                        (root / ".project-template.json").write_text(
                            json.dumps(
                                {
                                    "schema_version": 1,
                                    "workspace_mode": mode,
                                    "project_name": "Project-Template"
                                    if mode == "template"
                                    else "Sample",
                                }
                            ),
                            encoding="utf-8",
                        )
                    with (
                        open(os.devnull, "rb") as stdin,
                        mock.patch.object(
                            owner, "_run_command", return_value=7
                        ) as execute,
                        # The runner names a skipped member on stdout and an
                        # unusable identity on stderr. This suite runs inside
                        # the aggregate validation, where an uncaptured report
                        # reads as a finding about this workspace.
                        contextlib.redirect_stdout(io.StringIO()),
                        contextlib.redirect_stderr(io.StringIO()),
                    ):
                        status = owner.run_member(member, root=root, stdin=stdin)
                    if mode == "template":
                        self.assertEqual(7, status)
                        execute.assert_called_once()
                    elif mode == "derived":
                        self.assertEqual(0, status)
                        execute.assert_not_called()
                        self.assertIn(
                            (
                                member,
                                "not-applicable",
                                "template-maintenance check in a derived workspace",
                            ),
                            owner._unexecuted_members((member,), root=root),
                        )
                    else:
                        self.assertEqual(1, status)
                        execute.assert_not_called()
                        self.assertEqual(
                            (), owner._unexecuted_members((member,), root=root)
                        )

    def test_profile_stops_before_a_duplicate_normalized_leaf_execution(self) -> None:
        owner = profile_owner()
        duplicate = owner.ValidationLeaf(argv=("python3", "fixture.py", "check"))
        executed: list[str] = []
        with (
            mock.patch.dict(
                owner.LEAVES,
                {"first": duplicate, "alias": duplicate},
                clear=True,
            ),
            mock.patch.dict(
                owner.PROFILES,
                {"task": ("first", "alias")},
                clear=True,
            ),
            contextlib.redirect_stderr(io.StringIO()),
        ):
            status = owner.run_profile(
                "task",
                member_runner=lambda member, **_kwargs: executed.append(member) or 0,
            )

        self.assertEqual(1, status)
        self.assertEqual(["first"], executed)

    def test_unknown_profile_fails_before_executing_members(self) -> None:
        executed: list[str] = []
        status = profile_owner().run_profile(
            "unknown",
            member_runner=lambda member, **_kwargs: executed.append(member) or 0,
        )
        self.assertEqual(2, status)
        self.assertEqual([], executed)

    def test_full_profile_aggregates_member_failures(self) -> None:
        """A handoff needs the whole picture, not the earliest symptom."""
        executed: list[str] = []

        def member_runner(member: str, **_kwargs: object) -> int:
            executed.append(member)
            return int(member == "document-contract-all")

        with contextlib.redirect_stdout(io.StringIO()):
            status = profile_owner().run_profile("full", member_runner=member_runner)
        self.assertEqual(1, status)
        self.assertEqual(profile_members("full"), executed)

    def test_full_profile_aggregates_a_real_process_launch_failure(self) -> None:
        """An executable disappearing at launch is a governed member failure."""
        owner = profile_owner()
        executed: list[str] = []
        stderr = io.StringIO()

        def member_runner(member: str, *, root: Path, stdin: object) -> int:
            executed.append(member)
            if member == "document-contract-all":
                return owner._run_command(
                    ("project-template-command-that-does-not-exist",),
                    root=root,
                    stdin=stdin,
                )
            return 0

        with (
            contextlib.redirect_stderr(stderr),
            contextlib.redirect_stdout(io.StringIO()),
        ):
            status = owner.run_profile("full", member_runner=member_runner)

        self.assertEqual(1, status)
        self.assertEqual(profile_members("full"), executed)
        self.assertIn("dependency-audit", executed)
        self.assertEqual(
            "ERROR: validation command could not be started.\n",
            stderr.getvalue(),
        )

    def test_process_argument_overflow_is_a_non_reflective_failure(self) -> None:
        owner = profile_owner()
        stderr = io.StringIO()
        error = OSError(errno.E2BIG, "credential=ghp_do-not-reflect")
        with (
            open(os.devnull, "rb") as member_stdin,
            mock.patch.object(owner.subprocess, "Popen", side_effect=error),
            contextlib.redirect_stderr(stderr),
        ):
            status = owner._run_command(
                ("markdownlint-cli2", "--", "fixture.md"),
                root=ROOT,
                stdin=member_stdin,
            )

        self.assertEqual(1, status)
        self.assertEqual(
            "ERROR: validation command could not be started.\n",
            stderr.getvalue(),
        )
        self.assertNotIn("ghp_", stderr.getvalue())

    def test_a_member_is_dispatched_directly_not_through_a_profile(self) -> None:
        owner = profile_owner()
        self.assertEqual(
            "tracked-markdown-lint",
            owner.LEAVES["tracked-markdown-lint"].adapter,
        )
        self.assertNotIn("full", owner.LEAVES)

    def test_fast_and_task_profiles_fail_fast(self) -> None:
        cases = {
            "fast": "workspace-paths",
            "task": "cross-links",
        }
        for profile, failing_member in cases.items():
            with self.subTest(profile=profile):
                executed: list[str] = []

                def member_runner(member: str, **_kwargs: object) -> int:
                    executed.append(member)
                    return int(member == failing_member)

                status = profile_owner().run_profile(
                    profile, member_runner=member_runner
                )
                self.assertEqual(1, status)
                members = profile_members(profile)
                stop = members.index(failing_member) + 1
                self.assertEqual(members[:stop], executed)

    def test_profile_runner_uses_root_and_devnull_for_every_member(self) -> None:
        owner = profile_owner()
        observations: list[tuple[str, Path, bytes, str | None]] = []

        def member_runner(member: str, *, root: Path, stdin: object) -> int:
            observations.append((member, root, stdin.read(1), os.environ.get("TMPDIR")))
            return 0

        caller_temp = "/fixture/caller-temp"
        expected_member_temp = (
            "/tmp" if os.name == "posix" and Path("/tmp").is_dir() else caller_temp
        )
        with mock.patch.dict(os.environ, {"TMPDIR": caller_temp}):
            status = owner.run_profile("task", member_runner=member_runner)
            self.assertEqual(caller_temp, os.environ["TMPDIR"])

        self.assertEqual(0, status)
        self.assertEqual(
            [
                (member, ROOT, b"", expected_member_temp)
                for member in profile_members("task")
            ],
            observations,
        )

    def test_member_subprocess_is_root_anchored_from_non_repository_cwd(self) -> None:
        owner = profile_owner()
        if os.name == "nt":
            import windows_job

            with tempfile.TemporaryDirectory() as directory:
                previous_cwd = Path.cwd()
                try:
                    os.chdir(directory)
                    with (
                        open(os.devnull, "rb") as member_stdin,
                        mock.patch.object(windows_job, "run", return_value=0) as run,
                    ):
                        status = owner.run_member(
                            "document-contract-all", root=ROOT, stdin=member_stdin
                        )
                finally:
                    os.chdir(previous_cwd)
            self.assertEqual(0, status)
            run.assert_called_once_with(
                (
                    _sys.executable,
                    "-X",
                    "utf8",
                    "scripts/validation/documents.py",
                    "contracts",
                    "--mode",
                    "all",
                ),
                root=ROOT,
                stdin=member_stdin,
                timeout=None,
            )
            return
        process = mock.Mock()
        process.wait.return_value = 0
        with tempfile.TemporaryDirectory() as directory:
            previous_cwd = Path.cwd()
            try:
                os.chdir(directory)
                with (
                    open(os.devnull, "rb") as member_stdin,
                    mock.patch.object(
                        owner.subprocess, "Popen", return_value=process
                    ) as run,
                ):
                    status = owner.run_member(
                        "document-contract-all", root=ROOT, stdin=member_stdin
                    )
            finally:
                os.chdir(previous_cwd)

        self.assertEqual(0, status)
        # A `python3` leaf runs under this interpreter on every OS.
        run.assert_called_once_with(
            (
                _sys.executable,
                "scripts/validation/documents.py",
                "contracts",
                "--mode",
                "all",
            ),
            cwd=ROOT,
            stdin=member_stdin,
            start_new_session=os.name != "nt",
        )
        process.wait.assert_called_once_with()


if __name__ == "__main__":
    unittest.main()
