"""Task-wide atomic question budget ledger (WORKSPACE-INTERACTION-POLICY 2.0.0)."""

from __future__ import annotations

import contextlib
import json
import os
import tempfile
import time
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from validation_env_support import EnvError, hold_lock

POLICY_REL = Path(".agents/config/interaction-policy.json")
OCCUPYING_STATES = frozenset({"reserved", "emitted", "answered", "unknown"})
ALL_STATES = OCCUPYING_STATES | {"confirmed_not_emitted"}
VALID_PROVIDERS = frozenset({"codex", "claude", "antigravity"})
LOCK_WAIT = 5.0  # seconds, below the 15-second hook timeout


class QuestionBudgetError(RuntimeError):
    """Fail-closed error; callers must never bypass into plain-text questions."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


@dataclass(frozen=True)
class TaskKey:
    workspace_id: str
    generation: str
    task_id: str

    def as_dict(self) -> dict[str, str]:
        return {
            "workspace_id": self.workspace_id,
            "generation": self.generation,
            "task_id": self.task_id,
        }


def load_interaction_policy(root: Path) -> dict[str, Any]:
    """Load and strictly validate interaction-policy.json (2.0.0)."""
    policy_path = root / POLICY_REL
    if not policy_path.is_file():
        raise QuestionBudgetError(
            "POLICY_MISSING", f"interaction policy missing: {POLICY_REL.as_posix()}"
        )
    try:
        data = json.loads(policy_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise QuestionBudgetError(
            "POLICY_INVALID", f"invalid policy JSON: {exc}"
        ) from exc
    if not isinstance(data, dict):
        raise QuestionBudgetError("POLICY_INVALID", "policy root must be an object")
    if data.get("schema_version") != "2.0.0":
        raise QuestionBudgetError(
            "POLICY_VERSION_UNSUPPORTED",
            f"expected schema_version 2.0.0, got {data.get('schema_version')!r}",
        )
    if data.get("scope") != "task":
        raise QuestionBudgetError("POLICY_SCOPE_INVALID", "policy scope must be 'task'")
    limit = data.get("max_questions_per_task")
    if not isinstance(limit, int) or isinstance(limit, bool) or limit < 1:
        raise QuestionBudgetError(
            "POLICY_LIMIT_INVALID", "max_questions_per_task must be a positive int"
        )
    if data.get("plain_text_bypass") is not False:
        raise QuestionBudgetError(
            "POLICY_BYPASS_FORBIDDEN", "plain_text_bypass must be false"
        )
    return data


def _utc_now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def _private_parents(directory: Path) -> None:
    """Create missing directories as owner-only."""
    if not directory.is_dir():
        _private_parents(directory.parent)
        directory.mkdir(mode=0o700, exist_ok=True)


@contextlib.contextmanager
def _locked(directory: Path):
    """Hold the ledger lock, so parallel agents cannot lose a reservation."""
    deadline = time.monotonic() + LOCK_WAIT
    try:
        _private_parents(directory)
        while (fd := hold_lock(directory)) is None:
            if time.monotonic() > deadline:
                raise QuestionBudgetError("LEDGER_BUSY", "question ledger is locked")
            time.sleep(0.05)
    except (EnvError, OSError) as exc:
        raise QuestionBudgetError(
            "LEDGER_UNAVAILABLE", f"cannot lock question ledger: {exc}"
        ) from exc
    try:
        yield
    finally:
        os.close(fd)


def _atomic_write_json(path: Path, payload: dict[str, Any]) -> None:
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=".qbudget-", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, sort_keys=True)
            handle.write("\n")
        os.replace(tmp_name, path)
    except BaseException:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


class QuestionBudgetLedger:
    """Atomic task-scoped question budget store shared across providers/subagents."""

    def __init__(self, root: Path, ledger_path: Path, task_key: TaskKey) -> None:
        self.policy = load_interaction_policy(root)
        self.limit = int(self.policy["max_questions_per_task"])
        self.ledger_path = ledger_path
        self.task_key = task_key

    def _load(self) -> dict[str, Any]:
        if not self.ledger_path.exists():
            return {
                "schema_version": "2.0.0",
                "task_key": self.task_key.as_dict(),
                "limit": self.limit,
                "questions": {},
            }
        try:
            state = json.loads(self.ledger_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise QuestionBudgetError(
                "LEDGER_CORRUPT", f"failed to read question ledger: {exc}"
            ) from exc
        if (
            not isinstance(state, dict)
            or state.get("task_key") != self.task_key.as_dict()
        ):
            raise QuestionBudgetError(
                "TASK_KEY_MISMATCH", "ledger task_key does not match active task"
            )
        if not isinstance(state.get("questions"), dict):
            raise QuestionBudgetError(
                "LEDGER_CORRUPT", "ledger questions must be a dict"
            )
        return state

    def occupied_count(self, state: dict[str, Any] | None = None) -> int:
        data = self._load() if state is None else state
        return sum(
            1
            for entry in data["questions"].values()
            if isinstance(entry, dict) and entry.get("state") in OCCUPYING_STATES
        )

    def reserve(
        self,
        question_ids: list[str],
        *,
        provider: str,
        actor: str = "parent",
    ) -> dict[str, Any]:
        """Atomically reserve one or more question items for a single tool call."""
        if provider not in VALID_PROVIDERS:
            raise QuestionBudgetError(
                "PROVIDER_UNSUPPORTED",
                f"provider `{provider}` not in {sorted(VALID_PROVIDERS)}",
            )
        if not question_ids or any(
            not isinstance(q, str) or not q for q in question_ids
        ):
            raise QuestionBudgetError(
                "INVALID_QUESTION_ID", "question_ids must be non-empty"
            )
        with _locked(self.ledger_path.parent):
            return self._reserve(question_ids, provider, actor)

    def _reserve(
        self, question_ids: list[str], provider: str, actor: str
    ) -> dict[str, Any]:
        state = self._load()
        questions: dict[str, Any] = state["questions"]
        new_ids: list[str] = []
        reused_ids: list[str] = []
        for qid in question_ids:
            existing = questions.get(qid)
            if existing is None or existing.get("state") == "confirmed_not_emitted":
                if qid not in new_ids:
                    new_ids.append(qid)
            else:
                reused_ids.append(qid)
        occupied = self.occupied_count(state)
        if occupied + len(new_ids) > self.limit:
            raise QuestionBudgetError(
                "BUDGET_EXCEEDED",
                f"question budget exceeded: occupied={occupied}, requested={len(new_ids)}, limit={self.limit}",
            )
        now = _utc_now()
        for qid in new_ids:
            questions[qid] = {
                "state": "reserved",
                "provider": provider,
                "actor": actor,
                "reserved_at": now,
                "updated_at": now,
                "receipt_id": None,
                "answer_summary": None,
                "release_evidence": None,
            }
        _atomic_write_json(self.ledger_path, state)
        return {
            "reserved": new_ids,
            "reused": reused_ids,
            "occupied": self.occupied_count(state),
            "remaining": self.limit - self.occupied_count(state),
        }

    def mark_emitted(self, question_id: str, *, receipt_id: str | None = None) -> None:
        self._transition(question_id, "emitted", receipt_id=receipt_id)

    def mark_answered(self, question_id: str, *, answer_summary: str) -> None:
        self._transition(question_id, "answered", answer_summary=answer_summary)

    def mark_unknown(self, question_id: str, *, reason: str) -> None:
        """Record crash/lost-receipt as unknown without refunding budget."""
        self._transition(question_id, "unknown", release_evidence=reason)

    def release_not_emitted(self, question_id: str, *, evidence: str) -> None:
        if not evidence.strip():
            raise QuestionBudgetError(
                "RELEASE_EVIDENCE_REQUIRED",
                "releasing an unemitted reservation requires explicit evidence",
            )
        self._transition(
            question_id, "confirmed_not_emitted", release_evidence=evidence
        )

    def _transition(
        self,
        question_id: str,
        new_state: str,
        *,
        receipt_id: str | None = None,
        answer_summary: str | None = None,
        release_evidence: str | None = None,
    ) -> None:
        if new_state not in ALL_STATES:
            raise QuestionBudgetError("INVALID_STATE", f"unknown state `{new_state}`")
        with _locked(self.ledger_path.parent):
            state = self._load()
            entry = state["questions"].get(question_id)
            if not isinstance(entry, dict):
                raise QuestionBudgetError(
                    "QUESTION_NOT_RESERVED",
                    f"question `{question_id}` was not reserved",
                )
            entry["state"] = new_state
            entry["updated_at"] = _utc_now()
            if receipt_id is not None:
                entry["receipt_id"] = receipt_id
            if answer_summary is not None:
                entry["answer_summary"] = answer_summary
            if release_evidence is not None:
                entry["release_evidence"] = release_evidence
            _atomic_write_json(self.ledger_path, state)

    def summary(self) -> dict[str, Any]:
        state = self._load()
        occupied = self.occupied_count(state)
        return {
            "task_key": state["task_key"],
            "limit": self.limit,
            "occupied": occupied,
            "remaining": self.limit - occupied,
            "questions": state["questions"],
        }
