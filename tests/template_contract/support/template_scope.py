"""Mark contract tests whose inputs exist only in the template repository."""

from __future__ import annotations

import sys
import unittest
from collections.abc import Callable
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.lib.project_template_identity import load_identity

# A valid decision for tests; Stage 02 holds only designs that are not implemented yet.
SAMPLE_DECISION = "docs/02.architecture/02.decisions/0001-sample.md"
SAMPLE_DECISION_TEXT = (
    (ROOT / "tests/template_contract/fixtures/document-contracts/decision.txt")
    .read_text(encoding="utf-8")
    .partition("\n")[2]
)


def template_only(needs: str, *, root: Path = ROOT) -> Callable:
    """Skip a test or class in a derived workspace, stating what it needs.

    An unreadable identity raises here, so it fails the run instead of skipping.
    """

    return unittest.skipIf(
        load_identity(root).workspace_mode == "derived",
        f"template-only: needs {needs}",
    )


def first_document(directory: str, *, root: Path = ROOT) -> str:
    """Return the lowest-numbered document of a stage folder, whatever its name."""

    return min((root / directory).glob("[0-9]*.md")).relative_to(root).as_posix()
