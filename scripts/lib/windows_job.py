"""Run one Windows command inside an owned, kill-on-close Job Object."""

from __future__ import annotations

import ctypes
import os
import subprocess
import threading
import time
from ctypes import wintypes
from pathlib import Path
from typing import BinaryIO

SOURCE_TREES = ()


class JobConfirmationError(OSError):
    """Windows could not confirm that all processes in the Job stopped."""


class _BasicLimits(ctypes.Structure):
    _fields_ = [
        ("process_time", ctypes.c_int64),
        ("job_time", ctypes.c_int64),
        ("flags", wintypes.DWORD),
        ("minimum_working_set", ctypes.c_size_t),
        ("maximum_working_set", ctypes.c_size_t),
        ("active_process_limit", wintypes.DWORD),
        ("affinity", ctypes.c_size_t),
        ("priority_class", wintypes.DWORD),
        ("scheduling_class", wintypes.DWORD),
    ]


class _IoCounters(ctypes.Structure):
    _fields_ = [
        (name, ctypes.c_uint64)
        for name in (
            "read_operations",
            "write_operations",
            "other_operations",
            "read_bytes",
            "write_bytes",
            "other_bytes",
        )
    ]


class _ExtendedLimits(ctypes.Structure):
    _fields_ = [
        ("basic", _BasicLimits),
        ("io", _IoCounters),
        ("process_memory", ctypes.c_size_t),
        ("job_memory", ctypes.c_size_t),
        ("peak_process_memory", ctypes.c_size_t),
        ("peak_job_memory", ctypes.c_size_t),
    ]


class _StartupInfo(ctypes.Structure):
    _fields_ = [
        ("cb", wintypes.DWORD),
        ("reserved", wintypes.LPWSTR),
        ("desktop", wintypes.LPWSTR),
        ("title", wintypes.LPWSTR),
        ("x", wintypes.DWORD),
        ("y", wintypes.DWORD),
        ("x_size", wintypes.DWORD),
        ("y_size", wintypes.DWORD),
        ("x_count", wintypes.DWORD),
        ("y_count", wintypes.DWORD),
        ("fill", wintypes.DWORD),
        ("flags", wintypes.DWORD),
        ("show", wintypes.WORD),
        ("reserved_size", wintypes.WORD),
        ("reserved_data", ctypes.c_void_p),
        ("stdin", wintypes.HANDLE),
        ("stdout", wintypes.HANDLE),
        ("stderr", wintypes.HANDLE),
    ]


class _StartupInfoEx(ctypes.Structure):
    _fields_ = [("startup", _StartupInfo), ("attributes", ctypes.c_void_p)]


class _ProcessInfo(ctypes.Structure):
    _fields_ = [
        ("process", wintypes.HANDLE),
        ("thread", wintypes.HANDLE),
        ("pid", wintypes.DWORD),
        ("tid", wintypes.DWORD),
    ]


class _Accounting(ctypes.Structure):
    _fields_ = [
        ("user", ctypes.c_int64),
        ("kernel", ctypes.c_int64),
        ("period_user", ctypes.c_int64),
        ("period_kernel", ctypes.c_int64),
        ("faults", wintypes.DWORD),
        ("total", wintypes.DWORD),
        ("active", wintypes.DWORD),
        ("terminated", wintypes.DWORD),
    ]


class _PortAssociation(ctypes.Structure):
    _fields_ = [("key", ctypes.c_void_p), ("port", wintypes.HANDLE)]


class _JobMonitor:
    """Retain process handles; missing notification coverage is a failure."""

    def __init__(self, kernel, job):
        self.kernel, self.job = kernel, job
        self.lock = threading.Lock()
        self.stop = threading.Event()
        self.handles = {}
        self.failed = set()
        self.error = None
        kernel.CreateIoCompletionPort.argtypes = (
            wintypes.HANDLE,
            wintypes.HANDLE,
            ctypes.c_size_t,
            wintypes.DWORD,
        )
        kernel.CreateIoCompletionPort.restype = wintypes.HANDLE
        kernel.GetQueuedCompletionStatus.argtypes = (
            wintypes.HANDLE,
            ctypes.POINTER(wintypes.DWORD),
            ctypes.POINTER(ctypes.c_size_t),
            ctypes.POINTER(ctypes.c_void_p),
            wintypes.DWORD,
        )
        kernel.GetQueuedCompletionStatus.restype = wintypes.BOOL
        kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.IsProcessInJob.argtypes = (
            wintypes.HANDLE,
            wintypes.HANDLE,
            ctypes.POINTER(wintypes.BOOL),
        )
        kernel.IsProcessInJob.restype = wintypes.BOOL
        kernel.GetProcessId.argtypes = (wintypes.HANDLE,)
        kernel.GetProcessId.restype = wintypes.DWORD
        kernel.QueryInformationJobObject.argtypes = (
            wintypes.HANDLE,
            ctypes.c_int,
            ctypes.c_void_p,
            wintypes.DWORD,
            ctypes.POINTER(wintypes.DWORD),
        )
        kernel.QueryInformationJobObject.restype = wintypes.BOOL
        self.port = kernel.CreateIoCompletionPort(wintypes.HANDLE(-1), None, 0, 1)
        if not self.port:
            raise ctypes.WinError(ctypes.get_last_error())
        association = _PortAssociation(None, self.port)
        if not kernel.SetInformationJobObject(
            job, 7, ctypes.byref(association), ctypes.sizeof(association)
        ):
            error = ctypes.get_last_error()
            kernel.CloseHandle(self.port)
            raise ctypes.WinError(error)
        self.thread = threading.Thread(target=self._listen, daemon=True)
        self.thread.start()

    def _record(self, pid):
        with self.lock:
            if pid in self.handles:
                return
            handle = self.kernel.OpenProcess(0x00101000, False, pid)
            if not handle:
                self.failed.add(pid)
                return
            inside = wintypes.BOOL()
            if (
                not self.kernel.IsProcessInJob(handle, self.job, ctypes.byref(inside))
                or not inside.value
            ):
                self.kernel.CloseHandle(handle)
                self.failed.add(pid)
                return
            self.handles[pid] = (handle, True)

    def _listen(self):
        try:
            while not self.stop.is_set():
                message = wintypes.DWORD()
                key = ctypes.c_size_t()
                value = ctypes.c_void_p()
                if self.kernel.GetQueuedCompletionStatus(
                    self.port,
                    ctypes.byref(message),
                    ctypes.byref(key),
                    ctypes.byref(value),
                    50,
                ):
                    if message.value == 6 and value.value:
                        self._record(value.value)
                elif ctypes.get_last_error() != 258:
                    raise ctypes.WinError(ctypes.get_last_error())
        except Exception as exc:  # noqa: BLE001 - report monitor failures to caller
            with self.lock:
                self.error = exc

    def root(self, process):
        pid = self.kernel.GetProcessId(process.handle)
        if not pid:
            raise ctypes.WinError(ctypes.get_last_error())
        with self.lock:
            self.handles.setdefault(pid, (process.handle, False))
            self.failed.discard(pid)

    def _total(self):
        value = _Accounting()
        if not self.kernel.QueryInformationJobObject(
            self.job, 1, ctypes.byref(value), ctypes.sizeof(value), None
        ):
            raise ctypes.WinError(ctypes.get_last_error())
        return value.total

    def wait_all(self, timeout=10):
        deadline = time.monotonic() + timeout
        while True:
            total = self._total()
            with self.lock:
                handles = list(self.handles.values())
                failed = bool(self.failed) or self.error is not None
            if failed:
                raise JobConfirmationError("Cannot confirm every job process handle")
            if len(handles) == total:
                for handle, _owned in handles:
                    remaining = max(0, int((deadline - time.monotonic()) * 1000))
                    result = self.kernel.WaitForSingleObject(handle, remaining)
                    if result == 258:
                        raise JobConfirmationError(
                            "Cannot confirm every job process terminated"
                        )
                    if result != 0:
                        raise ctypes.WinError(ctypes.get_last_error())
                if self._total() == total:
                    with self.lock:
                        if (
                            not self.failed
                            and self.error is None
                            and len(self.handles) == total
                        ):
                            return
            if time.monotonic() >= deadline:
                raise JobConfirmationError("Cannot confirm every job process handle")
            time.sleep(0.01)

    def close(self):
        self.stop.set()
        self.thread.join()
        for handle, owned in self.handles.values():
            if owned:
                self.kernel.CloseHandle(handle)
        self.kernel.CloseHandle(self.port)


class _Process:
    def __init__(self, kernel, handle, command):
        self.kernel, self.handle, self.command = kernel, handle, command

    def wait(self, timeout=None):
        milliseconds = (
            0xFFFFFFFF if timeout is None else min(int(timeout * 1000), 0xFFFFFFFE)
        )
        result = self.kernel.WaitForSingleObject(self.handle, milliseconds)
        if result == 258:
            raise subprocess.TimeoutExpired(self.command, timeout)
        if result != 0:
            raise ctypes.WinError(ctypes.get_last_error())
        code = wintypes.DWORD()
        if not self.kernel.GetExitCodeProcess(self.handle, ctypes.byref(code)):
            raise ctypes.WinError(ctypes.get_last_error())
        return code.value

    def close(self):
        if not self.kernel.CloseHandle(self.handle):
            raise ctypes.WinError(ctypes.get_last_error())


def _spawn_in_job(kernel, job, command, *, root, stdin, stdout, stderr, env=None):
    """Request Job membership and restricted handle inheritance at creation."""
    import msvcrt

    kernel.InitializeProcThreadAttributeList.argtypes = (
        ctypes.c_void_p,
        wintypes.DWORD,
        wintypes.DWORD,
        ctypes.POINTER(ctypes.c_size_t),
    )
    kernel.InitializeProcThreadAttributeList.restype = wintypes.BOOL
    kernel.UpdateProcThreadAttribute.argtypes = (
        ctypes.c_void_p,
        wintypes.DWORD,
        ctypes.c_size_t,
        ctypes.c_void_p,
        ctypes.c_size_t,
        ctypes.c_void_p,
        ctypes.c_void_p,
    )
    kernel.UpdateProcThreadAttribute.restype = wintypes.BOOL
    kernel.DeleteProcThreadAttributeList.argtypes = (ctypes.c_void_p,)
    kernel.CreateProcessW.argtypes = (
        wintypes.LPCWSTR,
        wintypes.LPWSTR,
        ctypes.c_void_p,
        ctypes.c_void_p,
        wintypes.BOOL,
        wintypes.DWORD,
        ctypes.c_void_p,
        wintypes.LPCWSTR,
        ctypes.POINTER(_StartupInfoEx),
        ctypes.POINTER(_ProcessInfo),
    )
    kernel.CreateProcessW.restype = wintypes.BOOL
    kernel.DuplicateHandle.argtypes = (
        wintypes.HANDLE,
        wintypes.HANDLE,
        wintypes.HANDLE,
        ctypes.POINTER(wintypes.HANDLE),
        wintypes.DWORD,
        wintypes.BOOL,
        wintypes.DWORD,
    )
    kernel.DuplicateHandle.restype = wintypes.BOOL
    kernel.GetStdHandle.argtypes = (wintypes.DWORD,)
    kernel.GetStdHandle.restype = wintypes.HANDLE
    kernel.WaitForSingleObject.argtypes = (wintypes.HANDLE, wintypes.DWORD)
    kernel.WaitForSingleObject.restype = wintypes.DWORD
    kernel.GetExitCodeProcess.argtypes = (
        wintypes.HANDLE,
        ctypes.POINTER(wintypes.DWORD),
    )
    kernel.GetExitCodeProcess.restype = wintypes.BOOL
    size = ctypes.c_size_t()
    kernel.InitializeProcThreadAttributeList(None, 2, 0, ctypes.byref(size))
    if not size.value:
        raise ctypes.WinError(ctypes.get_last_error())
    storage = ctypes.create_string_buffer(size.value)
    attrs = ctypes.cast(storage, ctypes.c_void_p)
    if not kernel.InitializeProcThreadAttributeList(attrs, 2, 0, ctypes.byref(size)):
        raise ctypes.WinError(ctypes.get_last_error())
    duplicates = []
    null_fd = None
    try:
        if stdout == subprocess.DEVNULL or stderr == subprocess.DEVNULL:
            null_fd = os.open(os.devnull, os.O_WRONLY)
        raw = [msvcrt.get_osfhandle(stdin.fileno())]
        for value, std_id in ((stdout, -11), (stderr, -12)):
            if value is None:
                raw.append(kernel.GetStdHandle(std_id))
            elif value == subprocess.DEVNULL:
                raw.append(msvcrt.get_osfhandle(null_fd))
            else:
                raw.append(msvcrt.get_osfhandle(value.fileno()))
        current = kernel.GetCurrentProcess()
        for handle in raw:
            duplicate = wintypes.HANDLE()
            if not kernel.DuplicateHandle(
                current, handle, current, ctypes.byref(duplicate), 0, True, 2
            ):
                raise ctypes.WinError(ctypes.get_last_error())
            duplicates.append(duplicate)
        handles = (wintypes.HANDLE * len(duplicates))(*(h.value for h in duplicates))
        jobs = (wintypes.HANDLE * 1)(job)
        for attribute, value in ((0x20002, handles), (0x2000D, jobs)):
            if not kernel.UpdateProcThreadAttribute(
                attrs,
                0,
                attribute,
                ctypes.byref(value),
                ctypes.sizeof(value),
                None,
                None,
            ):
                raise ctypes.WinError(ctypes.get_last_error())
        startup = _StartupInfoEx()
        startup.startup.cb = ctypes.sizeof(startup)
        startup.startup.flags = 0x100
        startup.startup.stdin, startup.startup.stdout, startup.startup.stderr = (
            duplicates
        )
        startup.attributes = attrs
        info = _ProcessInfo()
        command_line = ctypes.create_unicode_buffer(subprocess.list2cmdline(command))
        environment = None
        if env is not None:
            if any(
                not isinstance(k, str)
                or not isinstance(v, str)
                or not k
                or "=" in k
                or "\0" in k
                or "\0" in v
                for k, v in env.items()
            ):
                raise ValueError("invalid Windows process environment")
            entries = [
                f"{k}={v}" for k, v in sorted(env.items(), key=lambda p: p[0].upper())
            ]
            environment = ctypes.create_unicode_buffer("\0".join(entries) + "\0\0")
        if not kernel.CreateProcessW(
            None,
            command_line,
            None,
            None,
            True,
            0x80000 | (0x400 if environment is not None else 0),
            ctypes.cast(environment, ctypes.c_void_p)
            if environment is not None
            else None,
            str(root),
            ctypes.byref(startup),
            ctypes.byref(info),
        ):
            raise ctypes.WinError(ctypes.get_last_error())
        kernel.CloseHandle(info.thread)
        return _Process(kernel, info.process, command)
    finally:
        for handle in duplicates:
            kernel.CloseHandle(handle)
        if null_fd is not None:
            os.close(null_fd)
        kernel.DeleteProcThreadAttributeList(attrs)


def _kernel():
    if os.name != "nt":
        raise OSError("Windows Job Objects are unavailable on this platform")
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.CreateJobObjectW.argtypes = (ctypes.c_void_p, wintypes.LPCWSTR)
    kernel.CreateJobObjectW.restype = wintypes.HANDLE
    kernel.SetInformationJobObject.argtypes = (
        wintypes.HANDLE,
        ctypes.c_int,
        ctypes.c_void_p,
        wintypes.DWORD,
    )
    kernel.SetInformationJobObject.restype = wintypes.BOOL
    kernel.GetCurrentProcess.restype = wintypes.HANDLE
    kernel.TerminateJobObject.argtypes = (wintypes.HANDLE, wintypes.UINT)
    kernel.TerminateJobObject.restype = wintypes.BOOL
    kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
    kernel.CloseHandle.restype = wintypes.BOOL
    return kernel


def run(
    command: tuple[str, ...],
    *,
    root: Path,
    stdin: BinaryIO,
    timeout: float | None = None,
    stdout: BinaryIO | int | None = None,
    stderr: BinaryIO | int | None = None,
    env: dict[str, str] | None = None,
) -> int:
    """Run a command in a job and verify every observed process has exited."""
    kernel = _kernel()
    handle = kernel.CreateJobObjectW(None, None)
    if not handle:
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        limits = _ExtendedLimits()
        limits.basic.flags = 0x00002000  # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
        if not kernel.SetInformationJobObject(
            handle, 9, ctypes.byref(limits), ctypes.sizeof(limits)
        ):
            raise ctypes.WinError(ctypes.get_last_error())
        monitor = _JobMonitor(kernel, handle)
        try:
            process = _spawn_in_job(
                kernel,
                handle,
                command,
                root=root,
                stdin=stdin,
                stdout=stdout,
                stderr=stderr,
                env=env,
            )
            try:
                try:
                    monitor.root(process)
                    status = process.wait(timeout=timeout)
                finally:
                    try:
                        if not kernel.TerminateJobObject(handle, 1):
                            raise ctypes.WinError(ctypes.get_last_error())
                        monitor.wait_all()
                    except OSError as error:
                        raise JobConfirmationError(
                            "Cannot confirm every job process terminated"
                        ) from error
                return status
            finally:
                process.close()
        finally:
            monitor.close()
    finally:
        if not kernel.CloseHandle(handle):
            raise ctypes.WinError(ctypes.get_last_error())
