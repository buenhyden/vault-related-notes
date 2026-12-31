"""The current structure (Stage 00) answers requirements and finished records."""

from __future__ import annotations

from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[3]
for folder in ("scripts/validation", "scripts/lib"):
    if str(ROOT / folder) not in sys.path:
        sys.path.insert(0, str(ROOT / folder))

import docs_relations
import document_scope
import policy_paths
import spec_evidence

SOURCE_TREES = ()

REQ = "docs/01.requirements/0001-plugin.md"
WS_AD = "docs/00.workspace/02.architecture/01.descriptions/0003-plugin.md"
WS_ADR = "docs/00.workspace/02.architecture/02.decisions/0001-search.md"
AD = "docs/02.architecture/01.descriptions/0001-plugin.md"
SPEC = "docs/03.specs/0001-panel"
ROW = "| REQ-0001-FR-0001 | {} | Shown |\n"


def document(artifact: str, status: str, body: str) -> str:
    return f'---\nartifact_id: "{artifact}"\nstatus: "{status}"\n---\n# Title\n\n{body}'


def owner_table(heading: str, owners: str) -> str:
    return (
        f"{heading}\n\n| Requirement | Owners | Result |\n| --- | --- | --- |\n"
        + ROW.format(owners)
    )


class CurrentArchitectureOwnerTests(unittest.TestCase):
    def setUp(self) -> None:
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        registry = self.root / docs_relations.REGISTRY
        registry.parent.mkdir(parents=True)
        shutil.copy2(ROOT / docs_relations.REGISTRY, registry)
        self.requirement("WS-AD-0003, WS-ADR-0001")
        self.write(
            WS_AD,
            document(
                "WS-AD-0003",
                "active",
                owner_table("#### Adoption Boundaries", "WS-AD-0003, WS-ADR-0001"),
            ),
        )
        self.write(WS_ADR, document("WS-ADR-0001", "active", "Text.\n"))

    def write(self, relative: str, text: str) -> None:
        path = self.root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8", newline="\n")

    def requirement(self, owners: str) -> None:
        body = "- **REQ-0001-FR-0001** — A panel.\n\n" + owner_table(
            docs_relations.REQUIREMENT_HEADING, owners
        )
        self.write(REQ, document("REQ-0001", "approved", body))

    def findings(self) -> list[str]:
        return docs_relations.downstream_findings(self.root)

    def test_the_current_description_owns_the_requirements(self) -> None:
        self.assertEqual([], self.findings())
        self.requirement("WS-AD-0003")
        self.assertTrue(any("REQ-0001-FR-0001" in item for item in self.findings()))

    def test_an_owner_that_is_not_active_is_reported(self) -> None:
        self.write(WS_ADR, document("WS-ADR-0001", "superseded", "Text.\n"))
        self.assertTrue(any("`WS-ADR-0001`" in item for item in self.findings()))

    def test_a_lost_table_is_reported(self) -> None:
        self.write(WS_AD, document("WS-AD-0003", "active", "No table.\n"))
        for owners in ("WS-AD-0003", "AD-0001, ADR-0029"):
            self.requirement(owners)
            found = self.findings()
            self.assertTrue(any("names an architecture owner" in i for i in found))
        self.requirement("none")
        self.assertEqual([], self.findings())

    def test_the_owning_description_is_active(self) -> None:
        table = owner_table("#### Adoption Boundaries", "WS-AD-0003, WS-ADR-0001")
        for status in ("draft", "superseded", "retired"):
            self.write(WS_AD, document("WS-AD-0003", status, table))
            self.assertTrue(any("is not active" in item for item in self.findings()))

    def test_two_owner_tables_are_ambiguous(self) -> None:
        table = owner_table(docs_relations.ARCHITECTURE_HEADING, "AD-0001")
        self.write(AD, document("AD-0001", "active", table))
        self.assertTrue(any("ambiguous" in item for item in self.findings()))

    def spec(self, architecture: str, status: str) -> list[str]:
        body = (
            "## Acceptance Criteria\n\n### Criteria\n\n"
            "| ID | Observable result | Requirement ID |\n| --- | --- | --- |\n"
            "| AC-0001 | A panel | REQ-0001-FR-0001 |\n\n"
            "### Planned Evidence\n\n"
            "| Verification ID | Acceptance ID | Evidence | Method | Location |\n"
            "| --- | --- | --- | --- | --- |\n"
            "| SPEC-0001-VER-0001 | AC-0001 | A test | behavior-test | Results |\n\n"
            "### Traceability\n\n"
            "| Requirement ID | Architecture ID | Acceptance ID | Verification ID |\n"
            "| --- | --- | --- | --- |\n"
            f"| REQ-0001-FR-0001 | {architecture} | AC-0001 | SPEC-0001-VER-0001 |\n"
        )
        self.write(f"{SPEC}/spec.md", document("SPEC-0001", "approved", body))
        self.write(
            f"{SPEC}/01.tasks/tsk-0001-panel.md",
            document("SPEC-0001-TSK-0001", status, "Text.\n"),
        )
        with mock.patch.object(spec_evidence, "ROOT", self.root):
            return [
                item
                for item in spec_evidence.spec_traceability_findings(
                    self.root / SPEC / "spec.md",
                    spec_evidence.stage12_declared_identifiers(self.root),
                )
                if "Traceability" in item
            ]

    def test_a_spec_cites_the_current_architecture(self) -> None:
        self.assertEqual([], self.spec("WS-AD-0003", "ready"))
        self.assertEqual([], self.spec("WS-ADR-0001", "ready"))
        self.assertTrue(self.spec("WS-ADR-0002", "ready"))

    def test_only_a_finished_spec_keeps_the_number_of_a_moved_design(self) -> None:
        with mock.patch.dict(policy_paths.MOVED_DESIGNS, clear=True):
            self.assertTrue(self.spec("ADR-0031", "completed"))
        old = "docs/02.architecture/02.decisions/0031-search.md"
        with mock.patch.dict(policy_paths.MOVED_DESIGNS, {old: WS_ADR}):
            self.assertEqual([], self.spec("ADR-0031", "completed"))
            self.assertTrue(self.spec("ADR-0031", "in-progress"))

    def test_a_workspace_number_is_read_whole(self) -> None:
        for pattern in (docs_relations.AUTHORITY_ID, spec_evidence.AUTHORITY_ID):
            self.assertEqual(["WS-ADR-0001"], pattern.findall("see WS-ADR-0001."))
        self.assertIsNotNone(document_scope.IDENTITY.search("WS-AD-0003"))


if __name__ == "__main__":
    unittest.main()
