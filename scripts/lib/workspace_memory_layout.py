"""Cross-platform D16 shared-memory identity, state machine, and purpose verifier."""

from __future__ import annotations

import json
import os
import sqlite3
import subprocess
import tempfile
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

CONTRACT_REL = Path(".agents/config/shared-memory-contract.json")
STATES = frozenset({"uninitialized", "active", "maintenance", "fenced", "verify_only"})
ALLOWED_TRANSITIONS = frozenset(
    {
        ("uninitialized", "maintenance"),
        ("active", "maintenance"),
        ("maintenance", "fenced"),
        ("fenced", "verify_only"),
        ("verify_only", "active"),
        ("verify_only", "fenced"),
        ("fenced", "maintenance"),
    }
)
STORE_PURPOSES = {
    "memory.sqlite3": "workspace-memory",
    "sessions.sqlite3": "session-capture",
    "analysis.sqlite3": "session-analysis",
}


class MemoryLayoutError(RuntimeError):
    """Fail-closed shared-memory contract error."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


@dataclass(frozen=True)
class VerifyToken:
    token_id: str
    workspace_id: str
    generation: str
    purpose: str
    expires_at: str


def _utc_now() -> datetime:
    return datetime.now(UTC)


def _iso_now() -> str:
    return _utc_now().isoformat(timespec="seconds")


def _atomic_write_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=".identity-", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, sort_keys=True)
            handle.write("\n")
        os.replace(tmp_name, path)
    except BaseException:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def load_shared_memory_contract(root: Path) -> dict[str, Any]:
    path = root / CONTRACT_REL
    if not path.is_file():
        raise MemoryLayoutError(
            "CONTRACT_MISSING",
            f"shared memory contract missing: {CONTRACT_REL.as_posix()}",
        )
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise MemoryLayoutError(
            "CONTRACT_INVALID", f"invalid contract JSON: {exc}"
        ) from exc
    if not isinstance(data, dict) or data.get("contract_version") != "2.0.0":
        raise MemoryLayoutError(
            "CONTRACT_VERSION_UNSUPPORTED",
            f"expected shared-memory contract_version 2.0.0, got {data.get('contract_version') if isinstance(data, dict) else None!r}",
        )
    return data


def resolve_canonical_workspace_root(cwd: Path) -> Path:
    """Resolve the canonical workspace root W from Git common-dir (D16 §1)."""
    proc = subprocess.run(
        ["git", "rev-parse", "--git-common-dir"],
        cwd=cwd,
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        raise MemoryLayoutError(
            "WORKSPACE_ROOT_UNRESOLVED",
            f"unable to resolve Git common-dir from {cwd}",
        )
    common_dir = Path(proc.stdout.strip())
    if not common_dir.is_absolute():
        common_dir = (cwd / common_dir).resolve()
    else:
        common_dir = common_dir.resolve()
    if common_dir.name != ".git":
        raise MemoryLayoutError(
            "WORKSPACE_ROOT_UNRESOLVED",
            f"unsupported separate/bare git-common-dir: {common_dir}",
        )
    return common_dir.parent


def verify_store_meta_readonly(
    db_path: Path,
    *,
    expected_purpose: str,
    expected_workspace_id: str,
    expected_generation: str,
) -> dict[str, str]:
    """Inspect SQLite store_meta in strict read-only URI mode before any write."""
    if not db_path.is_file():
        raise MemoryLayoutError("STORE_MISSING", f"store does not exist: {db_path}")
    uri = f"{db_path.resolve().as_uri()}?mode=ro"
    try:
        conn = sqlite3.connect(uri, uri=True)
    except sqlite3.Error as exc:
        raise MemoryLayoutError(
            "STORE_UNREADABLE", f"failed to open {db_path}: {exc}"
        ) from exc
    try:
        rows = dict(conn.execute("SELECT key, value FROM store_meta").fetchall())
    except sqlite3.Error as exc:
        raise MemoryLayoutError(
            "STORE_META_MISSING", f"store_meta unreadable in {db_path}: {exc}"
        ) from exc
    finally:
        conn.close()
    if rows.get("purpose") != expected_purpose:
        raise MemoryLayoutError(
            "PURPOSE_MISMATCH",
            f"expected purpose {expected_purpose!r}, found {rows.get('purpose')!r}",
        )
    if rows.get("workspace_id") != expected_workspace_id:
        raise MemoryLayoutError(
            "WORKSPACE_MISMATCH",
            f"expected workspace_id {expected_workspace_id!r}, found {rows.get('workspace_id')!r}",
        )
    if rows.get("generation") != expected_generation:
        raise MemoryLayoutError(
            "GENERATION_MISMATCH",
            f"expected generation {expected_generation!r}, found {rows.get('generation')!r}",
        )
    return {str(k): str(v) for k, v in rows.items()}


class WorkspaceIdentityStore:
    """Manage .workspace-memory/identity.json and enforce D16 §2A write guards."""

    def __init__(self, repo_root: Path, memory_root: Path | None = None) -> None:
        self.contract = load_shared_memory_contract(repo_root)
        self.memory_root = (
            memory_root
            if memory_root is not None
            else repo_root / self.contract["canonical_root"]
        )
        self.identity_path = self.memory_root / self.contract["identity"]["file"]

    def initialize(
        self,
        *,
        workspace_id: str,
        generation: str,
        state: str = "uninitialized",
    ) -> dict[str, Any]:
        if state not in STATES:
            raise MemoryLayoutError(
                "STATE_DISALLOWED", f"invalid initial state {state!r}"
            )
        payload = {
            "workspace_id": workspace_id,
            "generation": generation,
            "contract_version": "2.0.0",
            "state": state,
            "started_at": _iso_now(),
        }
        _atomic_write_json(self.identity_path, payload)
        return payload

    def read(self) -> dict[str, Any]:
        if not self.identity_path.is_file():
            raise MemoryLayoutError(
                "IDENTITY_MISSING", f"identity file missing: {self.identity_path}"
            )
        try:
            data = json.loads(self.identity_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise MemoryLayoutError(
                "IDENTITY_CORRUPT", f"invalid identity JSON: {exc}"
            ) from exc
        if not isinstance(data, dict):
            raise MemoryLayoutError(
                "IDENTITY_CORRUPT", "identity root must be an object"
            )
        required = set(self.contract["identity"]["required_fields"])
        missing = sorted(required - set(data))
        if missing:
            raise MemoryLayoutError(
                "IDENTITY_CORRUPT", f"identity missing required fields: {missing}"
            )
        if data.get("state") not in STATES:
            raise MemoryLayoutError(
                "STATE_DISALLOWED", f"invalid state {data.get('state')!r}"
            )
        return data

    def transition(
        self, new_state: str, *, new_generation: str | None = None
    ) -> dict[str, Any]:
        current = self.read()
        old_state = str(current["state"])
        if (old_state, new_state) not in ALLOWED_TRANSITIONS:
            raise MemoryLayoutError(
                "STATE_DISALLOWED",
                f"transition {old_state!r} -> {new_state!r} is not permitted",
            )
        current["state"] = new_state
        if new_generation is not None:
            current["generation"] = new_generation
        _atomic_write_json(self.identity_path, current)
        return current

    def assert_normal_write_allowed(
        self,
        *,
        workspace_id: str,
        generation: str,
    ) -> dict[str, Any]:
        current = self.read()
        state = str(current["state"])
        if state == "fenced":
            raise MemoryLayoutError(
                "WRITE_FENCED", "normal writes are blocked while fenced"
            )
        if state != "active":
            raise MemoryLayoutError(
                "STATE_DISALLOWED",
                f"normal writes require state='active', got {state!r}",
            )
        if current["workspace_id"] != workspace_id:
            raise MemoryLayoutError(
                "WORKSPACE_MISMATCH", "workspace_id does not match identity"
            )
        if current["generation"] != generation:
            raise MemoryLayoutError(
                "GENERATION_MISMATCH", "generation does not match identity"
            )
        return current

    def assert_verify_token_allowed(
        self,
        token: VerifyToken,
        *,
        purpose: str,
        now: datetime | None = None,
    ) -> dict[str, Any]:
        current = self.read()
        if current["state"] != "verify_only":
            raise MemoryLayoutError(
                "STATE_DISALLOWED",
                f"verify_only token requires state='verify_only', got {current['state']!r}",
            )
        if (
            token.workspace_id != current["workspace_id"]
            or token.generation != current["generation"]
            or token.purpose != purpose
        ):
            raise MemoryLayoutError(
                "VERIFY_TOKEN_INVALID",
                "verification token does not match workspace_id, generation, or purpose",
            )
        check_time = _utc_now() if now is None else now
        try:
            expires = datetime.fromisoformat(token.expires_at)
        except ValueError as exc:
            raise MemoryLayoutError(
                "VERIFY_TOKEN_INVALID", f"invalid expires_at: {exc}"
            ) from exc
        if expires <= check_time:
            raise MemoryLayoutError(
                "VERIFY_TOKEN_INVALID", "verification token has expired"
            )
        return current
