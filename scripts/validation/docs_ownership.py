#!/usr/bin/env python3
"""Validate WORKSPACE-GOVERNANCE-OWNERSHIP 1.0.1 contract and path boundaries."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
OWNERSHIP_REL = Path("docs/99.templates/01.contracts/governance-ownership.json")
SCHEMA_REL = Path("docs/99.templates/01.contracts/governance-ownership.schema.json")
SUPPORTED_VERSIONS = ("1.0.0", "1.0.1")
VALID_SCOPES = frozenset({"workspace", "agent", "provider", "product", "template"})
VALID_STATUSES = frozenset({"planned", "active", "retiring"})
VALID_FORMATS = frozenset({"markdown", "json", "yaml", "toml", "native"})
RELATIVE_PATH_RE = re.compile(
    r"^(?!/)(?![\s\S]*(?:^|/)\.\.(?:/|(?![\s\S])))[^\\:\x00-\x1f\x7f]+\Z"
)
JSON_POINTER_RE = re.compile(r"^(?:|/.*)\Z")


def is_valid_relative_path(value: Any) -> bool:
    """Return True when value satisfies the 1.0.1 workspaceRelativePath syntax."""
    return (
        isinstance(value, str) and bool(value) and bool(RELATIVE_PATH_RE.match(value))
    )


def _resolve_json_pointer(data: Any, pointer: str) -> bool:
    if pointer == "":
        return True
    if not pointer.startswith("/"):
        return False
    current = data
    for raw_token in pointer.split("/")[1:]:
        token = raw_token.replace("~1", "/").replace("~0", "~")
        if isinstance(current, dict) and token in current:
            current = current[token]
        elif isinstance(current, list) and token.isdigit():
            idx = int(token)
            if 0 <= idx < len(current):
                current = current[idx]
            else:
                return False
        else:
            return False
    return True


def _check_containment(root: Path, rel_path: str, *, must_exist: bool) -> str | None:
    if not is_valid_relative_path(rel_path):
        return f"invalid workspaceRelativePath `{rel_path}`"
    resolved_root = root.resolve()
    candidate = root.joinpath(*rel_path.split("/"))
    if must_exist:
        if not candidate.exists():
            return f"active path does not exist `{rel_path}`"
        try:
            resolved = candidate.resolve(strict=True)
            resolved.relative_to(resolved_root)
        except (OSError, ValueError):
            return f"path escapes workspace root `{rel_path}`"
        if resolved.is_dir():
            return f"path must reference a file, not a directory `{rel_path}`"
        return None
    # For planned outputs, check nearest existing ancestor stays inside root.
    probe = candidate
    while not probe.exists() and probe != probe.parent:
        probe = probe.parent
    try:
        probe.resolve(strict=True).relative_to(resolved_root)
    except (OSError, ValueError):
        return f"planned path ancestor escapes workspace root `{rel_path}`"
    return None


def _validate_source(
    root: Path,
    source: Any,
    label: str,
    *,
    is_active: bool,
) -> list[str]:
    errors: list[str] = []
    if not isinstance(source, dict):
        return [f"{label}: source must be an object"]
    allowed = {"path", "format", "anchor", "pointer"}
    extra = sorted(set(source) - allowed)
    if extra:
        errors.append(f"{label}: unexpected keys {extra}")
    path_val = source.get("path")
    fmt = source.get("format")
    if fmt not in VALID_FORMATS:
        errors.append(f"{label}: invalid format `{fmt}`")
    if "anchor" in source and "pointer" in source:
        errors.append(f"{label}: cannot specify both anchor and pointer")
    if "pointer" in source:
        ptr = source["pointer"]
        if not isinstance(ptr, str) or not JSON_POINTER_RE.match(ptr):
            errors.append(f"{label}: invalid JSON Pointer `{ptr}`")
    err = _check_containment(root, path_val, must_exist=is_active)
    if err:
        errors.append(f"{label}: {err}")
    elif is_active and "pointer" in source and fmt == "json":
        target = root.joinpath(*str(path_val).split("/"))
        try:
            payload = json.loads(target.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"{label}: failed to parse JSON `{path_val}`: {exc}")
        else:
            if not _resolve_json_pointer(payload, str(source["pointer"])):
                errors.append(
                    f"{label}: JSON Pointer `{source['pointer']}` not found in `{path_val}`"
                )
    return errors


def findings(root: Path = ROOT) -> list[str]:
    """Return all WORKSPACE-GOVERNANCE-OWNERSHIP contract findings."""
    ownership_path = root / OWNERSHIP_REL
    schema_path = root / SCHEMA_REL
    if not ownership_path.exists():
        return []
    errors: list[str] = []
    if not schema_path.exists():
        errors.append(f"missing ownership schema `{SCHEMA_REL.as_posix()}`")
    try:
        data = json.loads(ownership_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return [f"{OWNERSHIP_REL.as_posix()}: invalid JSON: {exc}"]
    if not isinstance(data, dict):
        return [f"{OWNERSHIP_REL.as_posix()}: root must be an object"]
    if data.get("contract_id") != "WORKSPACE-GOVERNANCE-OWNERSHIP":
        errors.append(
            f"{OWNERSHIP_REL.as_posix()}: contract_id must be WORKSPACE-GOVERNANCE-OWNERSHIP"
        )
    version = data.get("version")
    if version not in SUPPORTED_VERSIONS:
        errors.append(
            f"{OWNERSHIP_REL.as_posix()}: unsupported version `{version}` (expected 1.0.0 or 1.0.1)"
        )
    entries = data.get("entries")
    if not isinstance(entries, list):
        return errors + [f"{OWNERSHIP_REL.as_posix()}: entries must be a list"]

    seen_ids: set[str] = set()
    for idx, entry in enumerate(entries):
        prefix = f"{OWNERSHIP_REL.as_posix()}: entries[{idx}]"
        if not isinstance(entry, dict):
            errors.append(f"{prefix}: entry must be an object")
            continue
        rule_id = entry.get("rule_id")
        if not isinstance(rule_id, str) or not rule_id:
            errors.append(f"{prefix}: missing rule_id")
            continue
        if rule_id in seen_ids:
            errors.append(f"{prefix}: duplicate rule_id `{rule_id}`")
        seen_ids.add(rule_id)
        if entry.get("scope") not in VALID_SCOPES:
            errors.append(f"{prefix} ({rule_id}): invalid scope `{entry.get('scope')}`")
        status = entry.get("status")
        if status not in VALID_STATUSES:
            errors.append(f"{prefix} ({rule_id}): invalid status `{status}`")
        is_active = status == "active"
        errors.extend(
            _validate_source(
                root,
                entry.get("normative_owner"),
                f"{prefix} ({rule_id}) normative_owner",
                is_active=is_active,
            )
        )
        if "value_owner" in entry:
            errors.extend(
                _validate_source(
                    root,
                    entry.get("value_owner"),
                    f"{prefix} ({rule_id}) value_owner",
                    is_active=is_active,
                )
            )
        consumers = entry.get("consumers")
        if not isinstance(consumers, list):
            errors.append(f"{prefix} ({rule_id}): consumers must be a list")
        else:
            for c_idx, consumer in enumerate(consumers):
                errors.extend(
                    _validate_source(
                        root,
                        consumer,
                        f"{prefix} ({rule_id}) consumers[{c_idx}]",
                        is_active=is_active,
                    )
                )
        projections = entry.get("projections")
        if not isinstance(projections, list):
            errors.append(f"{prefix} ({rule_id}): projections must be a list")
        else:
            for p_idx, proj in enumerate(projections):
                p_label = f"{prefix} ({rule_id}) projections[{p_idx}]"
                if not isinstance(proj, dict):
                    errors.append(f"{p_label}: projection must be an object")
                    continue
                if proj.get("format") not in VALID_FORMATS:
                    errors.append(f"{p_label}: invalid format `{proj.get('format')}`")
                p_err = _check_containment(root, proj.get("path"), must_exist=is_active)
                if p_err:
                    errors.append(f"{p_label}: {p_err}")
                errors.extend(
                    _validate_source(
                        root,
                        proj.get("generated_from"),
                        f"{p_label} generated_from",
                        is_active=is_active,
                    )
                )
                if "generator" in proj:
                    g_err = _check_containment(
                        root, proj.get("generator"), must_exist=is_active
                    )
                    if g_err:
                        errors.append(f"{p_label} generator: {g_err}")
    return errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    args = parser.parse_args(argv)
    issues = findings(args.root)
    if issues:
        for issue in issues:
            print(f"ERROR: {issue}")
        return 1
    print("Governance ownership validation passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
