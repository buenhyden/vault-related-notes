#!/usr/bin/env python3
"""Own dependency provenance validation."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import subprocess
import sys
import tempfile
from collections.abc import Callable, Mapping, Sequence


ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/lib"))

from diagnostic_secrets import redact_repository_path  # noqa: E402
from stack_discovery import is_excluded  # noqa: E402

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = (
    "scripts",
    "tests",
)


CommandRunner = Callable[..., subprocess.CompletedProcess[str]]
ToolLookup = Callable[[str], str | None]
FileInventory = Callable[[Path], list[str]]

AUDIT_TIMEOUT_SECONDS = 300.0
DEPENDENCY_NODE_NAMES = frozenset(
    {
        "package.json",
        "package-lock.json",
        "pnpm-lock.yaml",
        "yarn.lock",
        "requirements.txt",
        "pyproject.toml",
    }
)


def _run_audit_command(
    command: list[str],
    *,
    cwd: Path | None = None,
    timeout: float | None = None,
) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        command,
        cwd=cwd,
        check=False,
        text=True,
        timeout=timeout,
    )


def _repo_relative(path: Path, root: Path) -> str:
    return path.relative_to(root).as_posix() or "."


def _display_path(relative: str) -> str:
    return redact_repository_path(relative)


def _resolved_tool(tool: str, tool_lookup: ToolLookup) -> str | None:
    candidate = tool_lookup(tool)
    if candidate is None:
        return None
    path = Path(candidate)
    if not path.is_absolute():
        return None
    try:
        resolved = path.resolve(strict=True)
        metadata = resolved.stat()
    except OSError:
        return None
    if not stat.S_ISREG(metadata.st_mode) or not os.access(resolved, os.X_OK):
        return None
    return str(resolved)


def _regular_single_link_node(path: Path, root: Path) -> bool:
    try:
        metadata = path.lstat()
        resolved = path.resolve(strict=True)
    except OSError:
        return False
    return (
        stat.S_ISREG(metadata.st_mode)
        and not stat.S_ISLNK(metadata.st_mode)
        and metadata.st_nlink == 1
        and resolved == path.absolute()
        and resolved.is_relative_to(root)
    )


def _dependency_nodes(root: Path) -> tuple[dict[str, list[Path]], list[str]]:
    nodes: dict[str, list[Path]] = {name: [] for name in DEPENDENCY_NODE_NAMES}
    errors: list[str] = []
    try:
        candidates = sorted(
            path
            for path in root.rglob("*")
            if path.name in DEPENDENCY_NODE_NAMES and not is_excluded(path, root)
        )
    except OSError:
        return nodes, ["[DEPENDENCY_PATH] dependency manifest discovery failed"]
    for path in candidates:
        relative = _repo_relative(path, root)
        if not _regular_single_link_node(path, root):
            errors.append(
                f"[DEPENDENCY_PATH] {_display_path(relative)}: "
                "regular single-link file required"
            )
            continue
        nodes[path.name].append(path)
    return nodes, sorted(set(errors))


def _package_manager(package_root: Path, nodes: dict[str, list[Path]]) -> str | None:
    for lockfile, manager in (
        ("package-lock.json", "npm"),
        ("pnpm-lock.yaml", "pnpm"),
        ("yarn.lock", "yarn"),
    ):
        if package_root / lockfile in nodes[lockfile]:
            return manager
    return None


def _execute_audit(
    command: list[str],
    *,
    cwd: Path | None,
    command_runner: CommandRunner,
) -> tuple[bool, bool]:
    try:
        result = command_runner(
            command,
            cwd=cwd,
            timeout=AUDIT_TIMEOUT_SECONDS,
        )
    except subprocess.TimeoutExpired:
        return False, True
    except OSError:
        return False, False
    return result.returncode == 0, False


def run_dependency_audit(
    *,
    root: Path = ROOT,
    command_runner: CommandRunner = _run_audit_command,
    tool_lookup: ToolLookup = shutil.which,
    environment: Mapping[str, str] | None = None,
) -> int:
    """Audit active dependency manifests with the established tool semantics."""
    root = root.resolve()
    environment = os.environ if environment is None else environment
    failures = 0
    nodes, node_errors = _dependency_nodes(root)

    print("=== Dependency Security Audit ===")
    if node_errors:
        for error in node_errors:
            print(f"  ❌ FAIL: {error}")
        print()
        print(f"❌ Dependency audit FAILED with {len(node_errors)} issues.")
        return 1

    print("[ Audit 1 ] JavaScript dependencies...")
    js_audit_count = 0
    for package_json in nodes["package.json"]:
        package_root = package_json.parent
        package_relative = _display_path(_repo_relative(package_root, root))
        package_path = _display_path(_repo_relative(package_json, root))
        manager = _package_manager(package_root, nodes)
        if manager is None:
            print(f"  ❌ FAIL: {package_path} exists without a supported lockfile.")
            failures += 1
            continue
        js_audit_count += 1

        if manager == "npm":
            executable = _resolved_tool("npm", tool_lookup)
            if executable is None:
                print(f"  ❌ FAIL: npm is required to audit {package_relative}.")
                failures += 1
                continue
            command = [executable, "audit", "--audit-level=high"]
        else:
            executable = _resolved_tool("corepack", tool_lookup)
            if executable is None:
                print(
                    f"  ❌ FAIL: corepack is required to audit {package_relative} "
                    f"with {manager}."
                )
                failures += 1
                continue
            if manager == "pnpm":
                command = [
                    executable,
                    "pnpm",
                    "audit",
                    "--audit-level",
                    "high",
                ]
            else:
                command = [
                    executable,
                    "yarn",
                    "npm",
                    "audit",
                    "--severity",
                    "high",
                ]

        passed, timed_out = _execute_audit(
            command,
            cwd=package_root,
            command_runner=command_runner,
        )
        if passed:
            print(f"  ✅ JavaScript security audit: OK for {package_relative}")
        elif timed_out:
            print(f"  ❌ FAIL: Dependency audit timed out for {package_relative}.")
            failures += 1
        else:
            print(
                "  ❌ FAIL: High-severity vulnerabilities found in "
                f"{package_relative} dependencies."
            )
            failures += 1
    if js_audit_count == 0:
        print("  ✅ JavaScript audit: not required; no active package manifests.")

    print("[ Audit 2 ] Python (pip) dependencies...")
    pip_audit = _resolved_tool("pip-audit", tool_lookup)
    ci = environment.get("CI", "false") == "true"
    python_audit_count = 0
    for requirements_file in nodes["requirements.txt"]:
        python_audit_count += 1
        relative = _display_path(_repo_relative(requirements_file, root))
        if pip_audit is not None:
            passed, timed_out = _execute_audit(
                [pip_audit, "-r", str(requirements_file)],
                cwd=None,
                command_runner=command_runner,
            )
            if passed:
                print(f"  ✅ Python security audit: OK for {relative}")
            elif timed_out:
                print(f"  ❌ FAIL: Python audit timed out for {relative}.")
                failures += 1
            else:
                print(f"  ❌ FAIL: Vulnerabilities found in {relative}.")
                failures += 1
        else:
            if ci:
                print(f"  ❌ FAIL: pip-audit is required in CI for {relative}.")
            else:
                print(
                    f"  ❌ FAIL: pip-audit is unavailable and required to audit {relative}."
                )
            failures += 1

    pyproject_count = 0
    for pyproject_file in nodes["pyproject.toml"]:
        pyproject_count += 1
        relative = _display_path(_repo_relative(pyproject_file, root))
        if pip_audit is not None:
            passed, timed_out = _execute_audit(
                [pip_audit, str(pyproject_file.parent)],
                cwd=None,
                command_runner=command_runner,
            )
            if passed:
                print(f"  ✅ Python project audit: OK for {relative}")
            elif timed_out:
                print(f"  ❌ FAIL: Python project audit timed out for {relative}.")
                failures += 1
            else:
                print(f"  ❌ FAIL: Vulnerabilities found for {relative}.")
                failures += 1
        else:
            if ci:
                print(f"  ❌ FAIL: pip-audit is required in CI for {relative}.")
            else:
                print(
                    f"  ❌ FAIL: pip-audit is unavailable and required to audit {relative}."
                )
            failures += 1
    if python_audit_count == 0 and pyproject_count == 0:
        print("  ✅ Python audit: not required; no active Python dependency manifests.")

    print()
    if failures:
        print(f"❌ Dependency audit FAILED with {failures} issues.")
        return 1
    print("✅ All dependency audits passed.")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("dependency-audit")
    arguments = parser.parse_args(argv)
    if arguments.command == "dependency-audit":
        return run_dependency_audit()
    parser.error(f"unknown command: {arguments.command}")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
