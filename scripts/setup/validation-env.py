#!/usr/bin/env python3
"""Install a workspace-owned validation toolset and run checks on an isolated clean clone.

`doctor` reports the host, the isolation the host can provide, the workspace
toolset and owned runs; it changes nothing. `install`, `update` and `remove`
manage one virtual environment in the Git-ignored `.workspace-env/` of the
main worktree from the committed hash lock, only with `--apply`; they never
touch global, user-site or shell configuration. `run` fetches one commit and
its history into an owner-marked, locked run directory and validates it inside
bubblewrap with no network, no host home, no runtime sockets, no inherited
input or environment and only the workspace toolset. `selftest` probes that
boundary with positive controls. `cleanup` removes only run directories this
workspace owns whose lock is free. Docker and Kubernetes are never used: this
template has no service stack, and the host daemon may run the user's own
services.
"""

from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import locale
import os
import platform
import secrets
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from datetime import UTC, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
from execution_resources import (
    DEFAULT_BUDGET,
    HOST_BUDGET,
    MAX_RUNS,
    Lease,
    ResourceError,
    binding,
    pool_path,
    recover,
    validate_timeout,
)
from validation_env_support import (
    PROBE,
    PUBLISHED_REF,
    SECRET_NAMES,
    EnvError,
    _is_link_or_reparse,
    git,
    git_env,
    hold_lock,
    installed_pins_match_lock,
    judge,
    locked_pins,
    lock_free,
    private_dir,
    read_marker,
    remove_owned,
    sandbox_command,
    tail,
    tool_versions as _tool_versions,
    tool_versions_match_lock,
    venv_python as _venv_python,
    write_marker,
)

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

ENV_DIR = ".workspace-env"
VENV = "venv"
WINDOWS_INSTALL_PENDING = "windows-install.pending"
LOCK = Path(__file__).with_name("validation-env.lock")
INSTALL_TIMEOUT = 900
RUN_TIMEOUT = 3600
# `full`, `release` and `regression` need Node (Node-based contract
# tests), which the Python toolset does not hold; `lint-format` needs a pinned base
# commit. The sandbox offers neither.
PROFILES = ("fast", "task")
SIGNALS = tuple(
    getattr(signal, name)
    for name in ("SIGTERM", "SIGINT", "SIGHUP")
    if hasattr(signal, name)
)


def _now() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main_root(cwd: Path) -> Path:
    common = git(cwd, "rev-parse", "--path-format=absolute", "--git-common-dir")
    return Path(common).parent


def workspace_id(root: Path) -> str:
    return hashlib.sha256(str(root).encode()).hexdigest()[:12]


def runs_base() -> Path:
    if os.name == "nt":
        raise EnvError(
            "ENV_UNAVAILABLE", "Windows isolated run storage is not implemented"
        )
    base = os.environ.get("VALIDATION_ENV_RUNS") or tempfile.gettempdir()
    return Path(base) / f"project-template-env-{os.getuid()}"


class _Stop(Exception):
    pass


def _raise_stop(*_: object) -> None:
    raise _Stop


@contextlib.contextmanager
def _stoppable():
    """Turn termination signals into `_Stop` so cleanup runs; restore them afterwards."""
    # A signal the caller ignores, such as SIGHUP under nohup, stays ignored.
    active = [s for s in SIGNALS if signal.getsignal(s) is not signal.SIG_IGN]
    previous = {s: signal.signal(s, _raise_stop) for s in active}
    try:
        yield
    finally:
        for sig, handler in previous.items():
            signal.signal(sig, handler)


@contextlib.contextmanager
def _shielded():
    """Ignore catchable signals during cleanup; a forced termination can still occur."""
    if os.name == "nt":
        previous = {sig: signal.signal(sig, signal.SIG_IGN) for sig in SIGNALS}
        try:
            yield
        finally:
            for sig, handler in previous.items():
                signal.signal(sig, handler)
        return
    blocked = signal.pthread_sigmask(signal.SIG_BLOCK, SIGNALS)
    try:
        yield
    finally:
        signal.pthread_sigmask(signal.SIG_SETMASK, blocked)


# --- workspace toolset -------------------------------------------------------


def venv_path(root: Path) -> Path:
    return root / ENV_DIR / VENV


def _locked_pins() -> dict[str, str]:
    return locked_pins(LOCK)


def _installed_pins_match_lock(venv: Path, *, runner=None) -> bool:
    return installed_pins_match_lock(
        venv,
        _locked_pins(),
        runner=runner
        if runner is not None
        else (_run_install_command if os.name == "nt" else None),
    )


def _tool_versions_match_lock(versions: dict) -> bool:
    return tool_versions_match_lock(versions, _locked_pins())


def env_state(root: Path, *, runner=None) -> dict:
    venv = venv_path(root)
    marker = read_marker(venv) if venv.is_dir() else None
    owned = bool(marker and marker.get("workspace") == workspace_id(root))
    pending = _windows_recovery_pending(root)
    lock = _sha256(LOCK)
    verified = owned and not pending and (os.name != "nt" or runner is not None)
    tools = _tool_versions(venv, runner=runner) if verified else {}
    healthy = (
        bool(tools)
        and _tool_versions_match_lock(tools)
        and _installed_pins_match_lock(venv, runner=runner)
    )
    return {
        "path": str(venv),
        "installed": owned,
        "foreign": venv.exists() and not owned,
        "lock_sha256": lock,
        "matches_lock": bool(
            owned and healthy and marker and marker.get("lock_sha256") == lock
        ),
        "verified": verified,
        "installed_at": marker.get("installed_at") if owned and marker else None,
        "tools": tools,
        "recovery_required": pending,
    }


def _pip_env() -> dict:
    """Ignore user pip configuration and caches so nothing outside the venv changes."""
    env = {k: v for k, v in os.environ.items() if not k.startswith("PIP_")}
    env.update(
        PIP_CONFIG_FILE=os.devnull,
        PIP_NO_CACHE_DIR="1",
        PIP_DISABLE_PIP_VERSION_CHECK="1",
    )
    env.pop("PYTHONUSERBASE", None)
    return env


def _run_install_command(
    argv: list[str], *, timeout: float, env: dict | None = None
) -> subprocess.CompletedProcess:
    """Capture installer output while ensuring Windows children share a Job."""
    if os.name != "nt":
        return subprocess.run(
            argv, env=env, capture_output=True, text=True, timeout=timeout, check=False
        )
    from windows_job import run as run_in_job

    if not Path(argv[0]).is_file():
        return subprocess.CompletedProcess(argv, 1, "", "Tool executable is missing.")

    with (
        open(os.devnull, "rb") as stdin,
        tempfile.TemporaryFile() as stdout,
        tempfile.TemporaryFile() as stderr,
    ):
        code = run_in_job(tuple(argv), root=Path.cwd(), stdin=stdin, timeout=timeout,
                          stdout=stdout, stderr=stderr, env=env)  # fmt: skip
        stdout.seek(0)
        stderr.seek(0)
        encoding = locale.getpreferredencoding(False)
        return subprocess.CompletedProcess(
            argv, code, stdout.read().decode(encoding, errors="replace"),
            stderr.read().decode(encoding, errors="replace"),
        )  # fmt: skip


def _base_interpreter() -> Path:
    """Use the base interpreter; Linux sandbox execution additionally requires /usr."""
    base = Path(getattr(sys, "_base_executable", sys.executable)).resolve()
    if os.name != "nt" and not base.is_relative_to("/usr"):
        raise EnvError(
            "ENV_INTERPRETER", f"{base} is outside /usr; run with the system python3"
        )
    return base


def _windows_recovery_pending(root: Path) -> bool:
    if os.name != "nt":
        return False
    try:
        (root / ENV_DIR / WINDOWS_INSTALL_PENDING).lstat()
    except FileNotFoundError:
        return False
    return True


def _require_recoverable(root: Path) -> None:
    if _windows_recovery_pending(root):
        raise EnvError(
            "ENV_RECOVERY_REQUIRED",
            "installer child exit was not confirmed; see Windows toolset recovery",
        )


def _removal_receipt(path: Path, workspace: str) -> Path:
    return path.with_name(f".{path.name}.remove-{workspace}")


def _remove_retired_toolset(path: Path, workspace: str) -> bool:
    receipt = _removal_receipt(path, workspace)
    if _is_link_or_reparse(path) or _is_link_or_reparse(receipt):
        return False
    if (read_marker(path) or {}).get("workspace") == workspace:
        # The inner marker is unlinked before rmdir. Keep ownership outside it.
        if not receipt.is_file():
            with receipt.open("xb"):
                pass
        if not remove_owned(path, workspace):
            return False
    elif receipt.is_file():
        # With just a receipt, retry only the final empty-directory removal.
        try:
            path.rmdir()
        except FileNotFoundError:
            pass
        except OSError:
            return False
    else:
        return False
    receipt.unlink()
    return True


def _remove_toolset_path(path: Path, workspace: str) -> bool:
    if os.name != "nt":
        return remove_owned(path, workspace)
    if path.name.startswith(f"{VENV}.discard-"):
        return _remove_retired_toolset(path, workspace)
    marker = read_marker(path)
    if not marker or marker.get("workspace") != workspace:
        return False
    # Retire a backup before deleting any of its contents.
    detached = path.rename(path.with_name(f"{VENV}.discard-{secrets.token_hex(4)}"))
    if path.name != VENV:
        return _remove_retired_toolset(detached, workspace)

    # Never unlink the live path's ownership marker in place.
    removed = False
    try:
        if "lock_sha256" in marker:
            # If removal fails, the returned directory may be partially deleted.
            marker.pop("lock_sha256")
            write_marker(detached, marker)
        removed = _remove_retired_toolset(detached, workspace)
        return removed
    finally:
        if not removed and (read_marker(detached) or {}).get("workspace") == workspace:
            detached.rename(path)
            receipt = _removal_receipt(detached, workspace)
            if not _is_link_or_reparse(receipt):
                receipt.unlink(missing_ok=True)


def _backup_paths(base: Path, workspace: str):
    if os.name == "nt":
        suffix = f".remove-{workspace}"
        retired = {
            path
            for path in base.glob(f"{VENV}.discard-*")
            if (read_marker(path) or {}).get("workspace") == workspace
        }
        for receipt in base.glob(f".{VENV}.discard-*{suffix}"):
            if receipt.is_file() and not _is_link_or_reparse(receipt):
                retired.add(receipt.with_name(receipt.name[1 : -len(suffix)]))
        yield from sorted(retired)
    for path in base.glob(f"{VENV}.old-*"):
        if (read_marker(path) or {}).get("workspace") == workspace:
            yield path


def _clear_backups(paths, workspace: str, *, error: str = "ENV_CLEANUP") -> None:
    for path in paths:
        if not _remove_toolset_path(path, workspace):
            raise EnvError(error, "owned backup could not be completely removed")


def _recover(root: Path) -> None:
    """Restore an owned leftover of an install that was killed before its rollback.

    Called only under the toolset lock. Leftovers are dropped only once a
    complete venv of this workspace is in place, so the last good copy is
    never lost.
    """
    _require_recoverable(root)
    base, venv = root / ENV_DIR, venv_path(root)
    mine = workspace_id(root)
    leftovers = sorted(base.glob(f"{VENV}.old-*"), key=lambda p: p.stat().st_mtime)
    ours = []
    for path in leftovers:
        marker = read_marker(path) or {}
        if marker.get("workspace") == mine and (
            os.name != "nt" or marker.get("lock_sha256")
        ):
            ours.append(path)
    if not ours:
        return
    current = read_marker(venv) if venv.is_dir() and not venv.is_symlink() else None
    complete = bool(
        current and current.get("workspace") == mine and current.get("lock_sha256")
    )
    if not complete:
        if venv.is_symlink():
            return
        if venv.exists() and (current is None or current.get("workspace") != mine):
            return
        if current is not None and not _remove_toolset_path(venv, mine):
            raise EnvError(
                "ENV_CLEANUP", "partial toolset could not be completely removed"
            )
        if venv.exists():
            return
        ours.pop().rename(venv)
    if os.name != "nt":
        _clear_backups(ours, mine)


def install(cwd: Path, apply: bool, update: bool = False) -> dict:
    root = main_root(cwd)
    if not apply:
        return _install(root, False, update)
    if os.name == "nt" and Path(sys.executable).resolve().is_relative_to(
        venv_path(root).resolve()
    ):
        raise EnvError("ENV_INTERPRETER", "run toolset management outside its venv")
    held = hold_lock(private_dir(root / ENV_DIR))
    if held is None:
        raise EnvError("ENV_BUSY", "a run or another install is using the toolset")
    try:
        if os.name != "nt" and recover(pool_path(), workspace_id(root))["blocked"]:
            raise EnvError("ENV_BUSY", "owned execution resources have not stopped")
        _recover(root)
        return _install(root, True, update)
    finally:
        os.close(held)


def _install(root: Path, apply: bool, update: bool) -> dict:
    _require_recoverable(root)

    def run_install(argv, **kwargs):
        if os.name != "nt":
            return _run_install_command(argv, **kwargs)
        pending = root / ENV_DIR / WINDOWS_INSTALL_PENDING
        # Publish before launch. Only a return after Job cleanup clears it.
        with pending.open("xb"):
            pass
        try:
            result = _run_install_command(argv, **kwargs)
        except Exception:
            _require_recoverable(root)
            raise
        pending.unlink()
        return result

    runner = run_install if apply and os.name == "nt" else None
    state = env_state(root, runner=runner)
    _require_recoverable(root)
    if state["foreign"]:
        raise EnvError(
            "ENV_FOREIGN", f"{state['path']} exists but this workspace does not own it"
        )
    if state["matches_lock"] and not update:
        if apply and os.name == "nt":
            mine = workspace_id(root)
            _clear_backups(_backup_paths(root / ENV_DIR, mine), mine)
        return {"action": "none", "reason": "installed from the current lock", **state}
    plan = {
        "action": "update" if state["installed"] else "install",
        "path": state["path"],
        "lock": str(LOCK),
        "lock_sha256": state["lock_sha256"],
        "applied": apply,
    }
    if not apply:
        return plan
    python = _base_interpreter()
    owner = {"workspace": workspace_id(root), "root": str(root)}
    # A virtual environment is not relocatable: its scripts name its own path.
    # Build it in place and keep the previous one aside until the new one works.
    stage, old = venv_path(root), root / ENV_DIR / f"{VENV}.old-{secrets.token_hex(4)}"
    prepared = root / ENV_DIR / f"{VENV}.stage-{secrets.token_hex(4)}"
    done = staged = prepared_created = False

    try:
        with _stoppable():
            if stage.exists():
                stage.rename(old)
            # Publish only an already-marked directory at the final venv path.
            prepared.mkdir(mode=0o700)
            prepared_created = True
            write_marker(prepared, owner)
            prepared.rename(stage)
            staged = True
            made = run_install([str(python), "-m", "venv", str(stage)], timeout=300)
            if made.returncode:
                raise EnvError(
                    "ENV_INSTALL", made.stderr.strip()[-2000:] or "venv failed"
                )
            result = run_install(
                [str(_venv_python(stage)), "-I", "-m", "pip", "install", "--require-hashes",
                 "--no-deps", "--only-binary=:all:", "--no-input", "-r", str(LOCK)],
                env=_pip_env(), timeout=INSTALL_TIMEOUT,
            )  # fmt: skip
            if result.returncode:
                raise EnvError(
                    "ENV_INSTALL", (result.stderr or result.stdout).strip()[-2000:]
                )
            versions = _tool_versions(stage, runner=runner)
            missing = [t for t, v in versions.items() if v is None]
            if missing:
                raise EnvError(
                    "ENV_INSTALL", f"installed toolset lacks {', '.join(missing)}"
                )
            if not _tool_versions_match_lock(versions):
                raise EnvError(
                    "ENV_INSTALL", "installed tool versions do not match the lock"
                )
            if not _installed_pins_match_lock(stage, runner=runner):
                raise EnvError(
                    "ENV_INSTALL", "installed dependencies do not match the lock"
                )
            write_marker(stage, {**owner, "lock_sha256": state["lock_sha256"],
                                 "installed_at": _now(), "python": platform.python_version()})  # fmt: skip
            done = True
    except _Stop:
        raise EnvError(
            "ENV_STOPPED", "the install was stopped; the previous toolset was kept"
        ) from None
    finally:
        with _shielded():
            _require_recoverable(root)
            if done:
                if os.name == "nt":
                    mine = workspace_id(root)
                    _clear_backups(_backup_paths(stage.parent, mine), mine)
                elif old.exists() and not remove_owned(old, workspace_id(root)):
                    raise EnvError(
                        "ENV_CLEANUP",
                        "toolset updated but backup cleanup is incomplete",
                    )
            else:
                # Only a stage this install created is discarded; a stop before the
                # rename leaves the previous venv where it was.
                if staged or (
                    prepared_created
                    and not prepared.exists()
                    and read_marker(stage) == owner
                ):
                    if not _remove_toolset_path(stage, workspace_id(root)):
                        raise EnvError(
                            "ENV_CLEANUP", "partial toolset cleanup is incomplete"
                        )
                if old.exists() and not stage.exists():
                    old.rename(stage)
            if prepared_created and prepared.exists():
                shutil.rmtree(prepared, ignore_errors=True)
    result = env_state(root)
    if os.name == "nt":
        result.update(tools=versions, matches_lock=True, verified=True)
    return {**plan, **result}


def remove(cwd: Path, apply: bool) -> dict:
    root = main_root(cwd)
    base, mine = root / ENV_DIR, workspace_id(root)
    _require_recoverable(root)
    state = env_state(root)
    if state["foreign"]:
        raise EnvError(
            "ENV_FOREIGN", f"{state['path']} exists but this workspace does not own it"
        )
    leftovers = os.name == "nt" and next(_backup_paths(base, mine), None) is not None
    plan = {"action": "remove" if state["installed"] or leftovers else "none", "path": state["path"],
            "applied": apply}  # fmt: skip
    if apply and plan["action"] == "remove":
        if os.name == "nt" and Path(sys.executable).resolve().is_relative_to(
            venv_path(root).resolve()
        ):
            raise EnvError("ENV_INTERPRETER", "run toolset management outside its venv")
        held = hold_lock(private_dir(base))
        if held is None:
            raise EnvError("ENV_BUSY", "a run or an install is using the toolset")
        try:
            _require_recoverable(root)
            if os.name == "nt":
                state = env_state(root)
                if state["foreign"]:
                    raise EnvError("ENV_FOREIGN", "the live toolset is not owned")
            elif recover(pool_path(), mine)["blocked"]:
                raise EnvError("ENV_BUSY", "owned execution resources have not stopped")
            if state["installed"] and not _remove_toolset_path(venv_path(root), mine):
                raise EnvError(
                    "ENV_REMOVE", "owned toolset could not be completely removed"
                )
            _clear_backups(_backup_paths(base, mine), mine, error="ENV_REMOVE")
        finally:
            os.close(held)
        # Retain the lock inode so a new holder cannot race an unlink.
    return plan


# --- isolation ---------------------------------------------------------------


def isolation_probe() -> dict:
    """Check that bubblewrap can start an isolated child on this host."""
    bwrap = shutil.which("bwrap")
    report: dict = {"bwrap": bwrap, "userns_restricted": None, "probe": None}
    with contextlib.suppress(OSError):
        flag = Path("/proc/sys/kernel/apparmor_restrict_unprivileged_userns")
        report["userns_restricted"] = flag.read_text().strip()
    if not bwrap:
        report["probe"] = "bubblewrap is not installed"
        return report
    version = subprocess.run(
        [bwrap, "--version"], capture_output=True, text=True, check=False
    )
    report["version"] = version.stdout.strip()
    with tempfile.TemporaryDirectory(prefix="validation-env-probe-") as scratch:
        (Path(scratch) / "repo").mkdir()
        result = subprocess.run(sandbox_command(Path(scratch), None, ["true"]),
                                capture_output=True, text=True, timeout=60, check=False)  # fmt: skip
    report["probe"] = "ok" if result.returncode == 0 else result.stderr.strip()[-500:]
    return report


# --- runs --------------------------------------------------------------------


def _new_run(root: Path, sha: str) -> tuple[Path, int]:
    """Create a private run directory, lock it for this process, then mark it ours."""
    base = private_dir(runs_base())
    directory = base / f"{datetime.now(UTC):%Y%m%dT%H%M%S}-{secrets.token_hex(3)}"
    directory.mkdir(mode=0o700)
    held = hold_lock(directory)
    assert held is not None
    write_marker(directory, {"workspace": workspace_id(root), "root": str(root),
                             "run_id": directory.name, "pid": os.getpid(), "ref": sha,
                             "created_at": _now()})  # fmt: skip
    return directory, held


def _clone(root: Path, sha: str, directory: Path) -> Path:
    """Fetch the commit, its history and the published main ref; nothing else of the host."""
    clone = directory / "work" / "repo"
    clone.parent.mkdir(mode=0o700)
    git(directory, "init", "--quiet", str(clone))
    # Fetching a commit that is not a ref tip needs protocol v2; a plain path is
    # not percent-decoded the way a file:// URL is.
    git(
        clone,
        "-c",
        "protocol.version=2",
        "fetch",
        "--quiet",
        "--no-tags",
        str(root),
        sha,
    )
    git(clone, "checkout", "--quiet", "--detach", "FETCH_HEAD")
    # Release checks compare against the published main, as a CI checkout has it.
    published = subprocess.run(
        ["git", "-C", str(root), "rev-parse", "--verify", "--quiet", PUBLISHED_REF],
        capture_output=True, text=True, check=False, env=git_env(),
    ).stdout.strip()  # fmt: skip
    if published:
        git(clone, "-c", "protocol.version=2", "fetch", "--quiet", "--no-tags", str(root),
            f"+{PUBLISHED_REF}:{PUBLISHED_REF}")  # fmt: skip
    (directory / "gitconfig").write_text(
        "[user]\n\tname = Validation Sandbox\n\temail = sandbox@example.invalid\n",
        encoding="utf-8",
    )
    return clone


def _execute(command: list[str], log: Path, lease: Lease) -> int:
    with log.open("wb") as out:
        lease.spawn(command, cwd=log.parent, stdout=out)
        code = lease.wait()
    if lease.failure_reason == "technical timeout":
        raise EnvError("ENV_TIMEOUT", "the owned execution exceeded its timeout")
    if lease.failure_reason:
        raise EnvError("ENV_RESOURCE", lease.failure_reason)
    return code


def _run_payload(args: list[str]) -> None:
    """Keep clone preparation and validation inside the same owned hard limits."""
    raw_root, sha, raw_directory, raw_venv, raw_argv = args
    directory = Path(raw_directory)
    clone = _clone(Path(raw_root), sha, directory)
    venv = Path(raw_venv) if raw_venv else None
    command = sandbox_command(
        clone.parent, venv, json.loads(raw_argv), directory / "gitconfig"
    )
    # Structured internal argv uses no shell; exec preserves the owned payload PID.
    os.execvpe(command[0], command, os.environ)  # nosec B606


def _sandboxed(
    cwd: Path, ref: str, keep: bool, timeout: float, argv: list[str], use_env: bool
):
    try:
        validate_timeout(timeout)
    except ResourceError as error:
        raise EnvError("ENV_BUDGET", str(error)) from error
    root = main_root(cwd)
    # Resolve the ref where the caller stands: a linked worktree has its own HEAD.
    sha = git(cwd, "rev-parse", "--verify", f"{ref}^{{commit}}")
    venv = venv_path(root) if use_env else None
    shared = None
    if venv is not None:
        if (root / ENV_DIR).is_dir():
            shared = hold_lock(root / ENV_DIR, exclusive=False)
            if shared is None:
                raise EnvError("ENV_BUSY", "the toolset is being installed or removed")
        if not env_state(root)["matches_lock"]:
            if shared is not None:
                os.close(shared)
            raise EnvError(
                "ENV_TOOLSET", "install the toolset first: ws env install --apply"
            )
    started = time.monotonic()
    result: dict = {"ref": sha}
    directory = held = lease = None
    try:
        with _stoppable():
            directory, held = _new_run(root, sha)
            result["run_id"] = directory.name
            lease = Lease.reserve(pool_path(), workspace_id(root), [directory], timeout)
            marker = read_marker(directory) or {}
            write_marker(directory, marker | {"resource_token": lease.token})
            worker = "import runpy,sys; m=runpy.run_path(sys.argv[1]); m['_run_payload'](sys.argv[2:])"
            command = [
                sys.executable,
                "-c",
                worker,
                str(Path(__file__).resolve()),
                str(root),
                sha,
                str(directory),
                str(venv or ""),
                json.dumps(argv),
            ]
            result["limits"] = {
                "cpu": DEFAULT_BUDGET.cpu,
                "memory_bytes": DEFAULT_BUDGET.memory_bytes,
                "owned_disk_bytes": DEFAULT_BUDGET.disk_bytes,
                "disk_enforcement": "owned-path-monitor",
            }
            result["exit"] = _execute(command, directory / "output.log", lease)
            result["log_tail"] = tail(directory / "output.log")
    except ResourceError as error:
        code = "ENV_TIMEOUT" if error.code == "RESOURCE_TIMEOUT" else "ENV_RESOURCE"
        raise EnvError(code, str(error)) from error
    except _Stop:
        result["exit"], result["stopped"] = 130, True
    finally:
        with _shielded():
            result["seconds"] = round(time.monotonic() - started, 1)
            result["kept"] = str(directory) if keep and directory else None
            removed = False
            stopped = lease is None or lease.stop()
            if directory is not None and not keep and stopped:
                removed = remove_owned(directory, workspace_id(root))
            result["removed"] = removed
            if lease is not None:
                result["reservation_released"] = bool(stopped and lease.release())
                if keep and stopped:
                    result["reservation_held_for_retained_paths"] = True
                elif not result["reservation_released"]:
                    result["cleanup_blocked"] = True
                    result["exit"] = 2
            for fd in (held, shared):
                if fd is not None:
                    os.close(fd)
    return result


def run(cwd: Path, profile: str, ref: str, keep: bool, timeout: float) -> dict:
    """Validate one commit in a clean clone inside the sandbox."""
    if os.name == "nt":
        raise EnvError("ENV_UNAVAILABLE", "Isolated validation is Linux only")
    argv = ["bash", "scripts/ws.sh", "validate", "--profile", profile]
    return {"profile": profile, **_sandboxed(cwd, ref, keep, timeout, argv, True)}


def selftest(cwd: Path, ref: str) -> dict:
    """Probe the sandbox `run` uses: controls must pass and every boundary must hold."""
    if os.name == "nt":
        raise EnvError("ENV_UNAVAILABLE", "Isolated validation is Linux only")
    root = main_root(cwd)
    use_env = env_state(root)["matches_lock"]
    venv = venv_path(root) if use_env else None
    canary = "VALIDATION_ENV_PROBE_TOKEN"
    os.environ[canary] = "synthetic-" + secrets.token_hex(4)
    argv = ["python3", "-c", PROBE, str(root), str(Path.home()), ",".join(SECRET_NAMES),
            str(venv or "")]  # fmt: skip
    try:
        outcome = _sandboxed(cwd, ref, False, 300, argv, use_env)
    finally:
        os.environ.pop(canary, None)
    try:
        probe = json.loads(outcome.pop("log_tail", "").strip().splitlines()[-1])
    except (ValueError, IndexError):
        return {
            **outcome,
            "passed": False,
            "failures": ["the probe produced no result"],
        }
    failures = judge(probe, venv, ENV_DIR)
    return {**outcome, "toolset": use_env, "probe": probe, "passed": not failures,
            "failures": failures}  # fmt: skip


def owned_runs(root: Path) -> list[dict]:
    base = runs_base()
    found: list[dict] = []
    if not base.is_dir() or base.is_symlink():
        return found
    for directory in sorted(base.iterdir()):
        if directory == pool_path():
            continue
        marker = read_marker(directory) if directory.is_dir() else None
        if not marker:
            found.append({"run": directory.name, "owner": None, "state": "unmarked"})
            continue
        if marker.get("workspace") != workspace_id(root):
            found.append({"run": directory.name, "owner": "other", "state": "foreign"})
            continue
        # The lock describes the caller; resource recovery separately verifies children.
        state = "orphan" if lock_free(directory) else "running"
        found.append({"run": directory.name, "owner": "this", "state": state,
                      "created_at": marker.get("created_at")})  # fmt: skip
    return found


def cleanup(cwd: Path, apply: bool) -> dict:
    """Remove this workspace's orphaned runs; never an unmarked or foreign directory."""
    if os.name == "nt":
        raise EnvError("ENV_UNAVAILABLE", "Isolated validation is Linux only")
    root = main_root(cwd)
    recovery = (
        recover(pool_path(), workspace_id(root), owned_root=runs_base())
        if apply
        else {"blocked_paths": []}
    )
    runs = owned_runs(root)
    orphans = [r["run"] for r in runs if r["state"] == "orphan"]
    removed = []
    for name in orphans if apply else []:
        directory = runs_base() / name
        if any(Path(p).is_relative_to(directory) for p in recovery["blocked_paths"]):
            continue
        held = hold_lock(directory)
        if held is None:
            continue
        try:
            if remove_owned(directory, workspace_id(root)):
                removed.append(name)
        finally:
            os.close(held)
    if apply:
        recovery["after_cleanup"] = recover(
            pool_path(), workspace_id(root), owned_root=runs_base()
        )
    return {
        "runs": runs,
        "orphans": orphans,
        "removed": removed,
        "applied": apply,
        "resource_recovery": recovery,
    }


def doctor(cwd: Path) -> dict:
    root = main_root(cwd)
    if os.name == "nt":
        system_root = os.environ.get("SystemRoot")
        powershell = (
            Path(system_root) / "System32/WindowsPowerShell/v1.0/powershell.exe"
            if system_root
            else None
        )
        return {
            "workspace": {"root": str(root), "id": workspace_id(root), **binding(cwd)},
            "host": {
                "os": platform.platform(),
                "arch": platform.machine(),
                "cpus": os.cpu_count(),
                "python": platform.python_version(),
            },
            "isolation": {
                "available": False,
                "reason": "Isolated validation is Linux only",
            },
            "toolset_management": {
                "available": bool(powershell and powershell.is_file()),
                "reason": "requires a private Windows ACL and a Python outside the managed venv",
            },
            "toolset": env_state(root),
        }
    meminfo: dict[str, int] = {}
    with contextlib.suppress(OSError, ValueError):
        for line in Path("/proc/meminfo").read_text().splitlines():
            key, value = line.split(":", 1)
            meminfo[key] = int(value.split()[0])
    os_name = None
    with contextlib.suppress(OSError):
        os_name = platform.freedesktop_os_release().get("PRETTY_NAME")
    usage = shutil.disk_usage(root)
    return {
        "workspace": {"root": str(root), "id": workspace_id(root), **binding(cwd)},
        "host": {
            "os": os_name,
            "kernel": platform.release(),
            "arch": platform.machine(),
            "cpus": os.cpu_count(),
            "memory_gib": round(meminfo.get("MemTotal", 0) / 2**20, 1),
            "available_gib": round(meminfo.get("MemAvailable", 0) / 2**20, 1),
            "disk_free_gib": round(usage.free / 2**30, 1),
            "python": platform.python_version(),
        },
        "isolation": isolation_probe(),
        "container_runtime": {"docker": shutil.which("docker"), "used": False},
        "toolset": env_state(root),
        "runs": owned_runs(root),
        "resources": {
            "pool": str(pool_path()),
            "aggregate": {
                "cpu": HOST_BUDGET.cpu,
                "memory_bytes": HOST_BUDGET.memory_bytes,
                "disk_bytes": HOST_BUDGET.disk_bytes,
                "max_runs": MAX_RUNS,
            },
            "disk_enforcement": "owned-path-monitor",
        },
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("doctor")
    for name in ("install", "update", "remove", "cleanup"):
        commands.add_parser(name).add_argument("--apply", action="store_true")
    runner = commands.add_parser("run")
    runner.add_argument("--profile", choices=PROFILES, default="fast")
    runner.add_argument("--ref", default="HEAD")
    runner.add_argument("--keep", action="store_true")
    runner.add_argument("--timeout", type=float, default=RUN_TIMEOUT)
    commands.add_parser("selftest").add_argument("--ref", default="HEAD")
    args = parser.parse_args(argv)
    cwd = Path.cwd()
    try:
        if os.name == "nt" and args.command in ("run", "selftest", "cleanup"):
            raise EnvError(
                "ENV_UNAVAILABLE",
                "Isolated validation is Linux only",
            )
        if args.command == "doctor":
            result, code = doctor(cwd), 0
        elif args.command in ("install", "update"):
            result, code = install(cwd, args.apply, args.command == "update"), 0
        elif args.command == "remove":
            result, code = remove(cwd, args.apply), 0
        elif args.command == "cleanup":
            result, code = cleanup(cwd, args.apply), 0
        elif args.command == "run":
            result = run(cwd, args.profile, args.ref, args.keep, args.timeout)
            code = result.get("exit", 1)
        else:
            result = selftest(cwd, args.ref)
            code = 0 if result["passed"] else 1
    except (EnvError, ResourceError) as error:
        print(json.dumps({"error": error.code, "message": str(error)}), file=sys.stderr)
        return 2
    except (OSError, subprocess.SubprocessError) as error:
        print(
            json.dumps({"error": "ENV_UNAVAILABLE", "message": str(error)}),
            file=sys.stderr,
        )
        return 2
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return code


if __name__ == "__main__":
    sys.exit(main())
