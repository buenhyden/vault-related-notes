#!/usr/bin/env python3
"""PostToolUse feedback: check the shape and lint of the files an agent edited.

Claude sends `tool_input.file_path`; Codex sends the patch text in
`tool_input.command`. The check never writes a file. A finding exits 2 with the
reason on stderr, which both providers show to the model; the edit stays. Bad
input or a missing tool exits 0, because the commit hook runs the same checks.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROJECT_BINDING_REL = Path(".agents/config/project-binding.json")
# Default fallback when a temporary test fixture has no project-binding.json.
DEFAULT_LINTED = (
    "src/",
    "tests/application/",
    ".github/scripts/",
    "esbuild.config.mjs",
)


def load_linted_paths(root: Path = ROOT) -> tuple[str, ...]:
    """Read repository-scoped Oxlint paths from the project overlay config."""
    for base in (root, ROOT):
        binding = base / PROJECT_BINDING_REL
        if not binding.is_file():
            continue
        try:
            data = json.loads(binding.read_text(encoding="utf-8"))
        except OSError, ValueError:
            continue
        paths = (data.get("edit_check") or {}).get("oxlint_paths")
        if isinstance(paths, list) and all(isinstance(item, str) for item in paths):
            return tuple(paths)
    return DEFAULT_LINTED


LINTED = load_linted_paths(ROOT)
CODE = {".ts", ".mts", ".cts", ".js", ".mjs", ".cjs"}
SHAPED = CODE | {".css", ".json"}
PATCHED = re.compile(r"^\*\*\* (?:Add File|Update File|Move to): (.+)$", re.M)


def edited_files(payload: object, root: Path = ROOT) -> list[str]:
    """Return the edited files that exist below `root`, relative to it."""
    if not isinstance(payload, dict) or not isinstance(payload.get("tool_input"), dict):
        return []
    tool_input = payload["tool_input"]
    named = [tool_input.get("file_path")]
    if payload.get("tool_name") == "apply_patch":
        named = PATCHED.findall(str(tool_input.get("command", "")))
    base = Path(str(payload.get("cwd") or root))
    found: list[str] = []
    for name in named:
        if not isinstance(name, str) or not name.strip():
            continue
        path = (base / name.strip()).resolve()
        if path.is_file() and path.is_relative_to(root.resolve()):
            found.append(path.relative_to(root.resolve()).as_posix())
    return sorted(set(found))


def commands(files: list[str], root: Path = ROOT) -> list[list[str]]:
    """Return the read-only checks that apply to the files."""
    node = shutil.which("node")
    checks = []
    for tool, flags, types in (
        ("oxfmt", ["--check", "--no-error-on-unmatched-pattern"], SHAPED),
        ("oxlint", ["--deny-warnings"], CODE),
    ):
        program = root / "node_modules" / tool / "bin" / tool
        # `./` keeps a file name from being read as an option.
        chosen = [
            f"./{name}"
            for name in files
            if Path(name).suffix in types
            and (tool == "oxfmt" or name.startswith(LINTED))
        ]
        if node and chosen and program.is_file():
            checks.append([node, str(program), *flags, *chosen])
    # The hook's own Python may be in an environment that is not on PATH.
    paths = [str(Path(sys.executable).parent), os.environ.get("PATH", "")]
    ruff = shutil.which("ruff", path=os.pathsep.join(paths))
    chosen = [f"./{name}" for name in files if name.endswith(".py")]
    if ruff and chosen:
        for flags in (["check"], ["format", "--check"]):
            checks.append([ruff, *flags, "--force-exclude", *chosen])
    return checks


def main() -> int:
    try:
        # Providers send UTF-8; the Windows locale would not decode it.
        payload = json.loads(sys.stdin.buffer.read())
    except ValueError:
        return 0
    failed = False
    # The providers stop the hook after 15 seconds.
    deadline = time.monotonic() + 12
    for command in commands(edited_files(payload)):
        try:
            result = subprocess.run(
                command,
                cwd=ROOT,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=max(0.1, min(6, deadline - time.monotonic())),
                check=False,
            )
        except OSError, subprocess.TimeoutExpired:
            continue
        # Ruff exits 2 when it cannot run, such as for settings it does not know.
        if result.returncode == 1 or (
            result.returncode and "node_modules" in command[1]
        ):
            failed = True
            print((result.stdout + result.stderr).strip()[:4000], file=sys.stderr)
    if failed:
        print(
            "Fix shape with `npm run format` or `ruff format <file>`; "
            "fix lint in the file.",
            file=sys.stderr,
        )
    return 2 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
