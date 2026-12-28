#!/usr/bin/env python3
"""Open a regular file beneath a root without following links, on any OS.

POSIX walks directory descriptors, so a component swapped for a symlink
mid-walk is refused. Windows and other hosts without dir_fd check each
component with lstat (no symlink or junction, a directory, the root's device)
and then open by path; that check and the open are not atomic.
"""

from __future__ import annotations

from contextlib import ExitStack
import os
from pathlib import Path
import stat
from collections.abc import Sequence


def _flag(name: str) -> int:
    return getattr(os, name, 0)


DIR_FLAGS = (
    os.O_RDONLY | _flag("O_DIRECTORY") | _flag("O_NOFOLLOW") | _flag("O_CLOEXEC")
)
FILE_FLAGS = (
    os.O_RDONLY
    | _flag("O_NOFOLLOW")
    | _flag("O_NONBLOCK")
    | _flag("O_CLOEXEC")
    | _flag("O_BINARY")
)
DIR_FD = os.open in os.supports_dir_fd and hasattr(os, "O_DIRECTORY")


def _linked(path: Path) -> bool:
    return path.is_symlink() or os.path.isjunction(path)


def open_beneath(
    stack: ExitStack, root: Path, parts: Sequence[str], *, same_device: bool = True
) -> tuple[int, int]:
    """Return (file descriptor, root device) for root/parts; OSError if unsafe."""
    if not parts:
        raise OSError("no file named beneath the root")
    if DIR_FD:
        directory = os.open(root, DIR_FLAGS)
        stack.callback(os.close, directory)
        device = os.fstat(directory).st_dev
        for part in parts[:-1]:
            directory = os.open(part, DIR_FLAGS, dir_fd=directory)
            stack.callback(os.close, directory)
            if same_device and os.fstat(directory).st_dev != device:
                raise OSError("path crosses a device boundary")
        descriptor = os.open(parts[-1], FILE_FLAGS, dir_fd=directory)
    else:
        current = Path(root)
        if _linked(current) or not current.is_dir():
            raise OSError("root is not a real directory")
        device = os.lstat(current).st_dev
        for part in parts[:-1]:
            current = current / part
            info = os.lstat(current)
            if (
                _linked(current)
                or not stat.S_ISDIR(info.st_mode)
                or (same_device and info.st_dev != device)
            ):
                raise OSError("unsafe directory component")
        target = current / parts[-1]
        if _linked(target):
            raise OSError("target is a link")
        descriptor = os.open(target, FILE_FLAGS)
    stack.callback(os.close, descriptor)
    return descriptor, device
