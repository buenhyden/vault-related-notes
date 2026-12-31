"""A02B: prefix, outer sections, archive fields and reference direction fail closed."""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.validation import docs_a02b

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ("scripts/validation",)

CONTRACT = ROOT / docs_a02b.CONTRACT
POLICY = (
    '---\ntitle: "Release gates"\nartifact_id: "{}"\n---\n# Release gates\n\n'
    "## 내용 계약\n\n### 본문과 규칙\n\nRules.\n"
)


class A02BRepository:
    """A disposable Git tree holding the real contract."""

    def __init__(self) -> None:
        self._directory = tempfile.TemporaryDirectory()
        self.root = Path(self._directory.name)
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)
        destination = self.root / docs_a02b.CONTRACT
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(CONTRACT, destination)

    def write(self, relative: str, text: str) -> None:
        destination = self.root / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(text, encoding="utf-8", newline="\n")

    def findings(self) -> list[str]:
        return docs_a02b.findings(self.root)

    def exit_code(self) -> int:
        return docs_a02b.main(["--root", str(self.root)])

    def close(self) -> None:
        self._directory.cleanup()


class A02BContractTests(unittest.TestCase):
    def setUp(self) -> None:
        self.repository = A02BRepository()
        self.addCleanup(self.repository.close)

    def assertRejected(self, code: str) -> None:
        found = self.repository.findings()
        self.assertTrue(any(code in item for item in found), found)
        self.assertEqual(1, self.repository.exit_code())

    def test_the_current_repository_conforms(self) -> None:
        self.assertEqual([], docs_a02b.findings(ROOT))
        self.assertEqual([], self.repository.findings())
        self.assertEqual(0, self.repository.exit_code())

    def test_flat_and_block_scope_read_as_one_mapping(self) -> None:
        flat = '---\ntitle: "A"\nscope: {"subject": "workspace", "layer": "workspace"}\n---\n'
        block = '---\ntitle: "A"\nscope:\n  subject: "workspace"\n  layer: "workspace"\n---\n'
        self.assertEqual(
            docs_a02b.parse_frontmatter(flat), docs_a02b.parse_frontmatter(block)
        )
        with self.assertRaises(TypeError):
            docs_a02b.parse_frontmatter("---\n- not\n- a mapping\n---\n")

    def test_folder_and_artifact_id_prefix_mismatch_is_rejected(self) -> None:
        self.repository.write(
            "docs/00.workspace/04.quality/release-gates.md",
            POLICY.format("WS-PRC-0001"),
        )
        self.assertRejected("A02B_PREFIX")

    def test_each_document_kind_has_one_form(self) -> None:
        contract = json.loads(CONTRACT.read_text(encoding="utf-8"))
        self.assertNotIn("templates", contract[docs_a02b.SECTION])
        self.assertFalse(
            [k for k, v in contract["payload_profiles"].items() if "required_h4" in v]
        )

    def test_a_section_that_repeats_metadata_or_a_payload_heading_is_rejected(
        self,
    ) -> None:
        contract = json.loads(CONTRACT.read_text(encoding="utf-8"))
        text = "## 문서 개요\n\n### 책임과 적용 범위\n\n{}\n\n## 내용 계약\n\n### 본문과 규칙\n\n#### {}\n\nRules.\n"
        owned = "It owns the build. Feature behaviour belongs to the Specs."
        for body, heading, code in (
            (
                "Owner: A. Subject: B. Responsibility layer: `agent`.",
                "Rules",
                "A02B_RESTATED_METADATA",
            ),
            (
                "소유자: A. 대상: B. 책임 계층: `product`.",
                "Rules",
                "A02B_RESTATED_METADATA",
            ),
            (owned, "Scope", "A02B_REPEATED_HEADING"),
            (owned, "Decision Scope", "A02B_REPEATED_HEADING"),
            (owned, "Rules", None),
            (
                "Owner: A. Subject: B. Never deploy on Friday. "
                "Responsibility layer: `agent`.",
                "Rules",
                None,
            ),
            (owned + "\n\n#### Scope\n\nOutside the payload.", "Rules", None),
        ):
            with self.subTest(body=body, heading=heading):
                found = docs_a02b.pointer_findings(
                    "docs/a.md", text.format(body, heading), contract
                )
                self.assertEqual(1 if code else 0, len(found), found)
                if code:
                    self.assertIn(code, found[0])

    def test_every_registered_heading_pair_is_refused_in_a_document(self) -> None:
        contract = json.loads(CONTRACT.read_text(encoding="utf-8"))
        same = contract["same_meaning_payload_headings"]
        self.assertEqual(set(contract["optional_headings"]), set(same))
        text = (
            "## 내용 계약\n\n### 본문과 규칙\n\n#### {}\n\nRules.\n\n"
            "### {}\n\nIts own text.\n"
        )
        for optional, headings in same.items():
            for heading in headings:
                with self.subTest(optional=optional, heading=heading):
                    found = docs_a02b.pointer_findings(
                        "docs/a.md", text.format(heading, optional), contract
                    )
                    self.assertEqual(1, len(found), found)
                    self.assertIn("A02B_REPEATED_HEADING", found[0])
        self.repository.write(
            "docs/00.workspace/04.quality/release-gates.md",
            POLICY.format("WS-QUA-0001").replace("Rules.", "#### Checks\n\nRules.")
            + "\n## 적용과 확인\n\n### 확인 기준\n\nIts own text.\n",
        )
        self.assertRejected("A02B_REPEATED_HEADING")

    def test_an_outer_section_that_adds_nothing_is_rejected(self) -> None:
        contract = json.loads(CONTRACT.read_text(encoding="utf-8"))
        outer = "## 문서 개요\n\n### 목적과 독자\n\n{}\n\n## 내용 계약\n\n### 본문과 규칙\n\nRules.\n"
        for body in (
            "",
            "<!-- 독자를 적음 -->",
            "Document: A guide. Content: [본문과 규칙](#본문과-규칙).",
            "Related documents: [Links](#links), [More](#more).",
            "[본문과 규칙](#본문과-규칙)",
            "- [A](#a)\n- [B](#b)",
            "[A](#a),[B](#b)",
        ):
            with self.subTest(body=body):
                found = docs_a02b.pointer_findings(
                    "docs/a.md", outer.format(body), contract
                )
                self.assertEqual(1, len(found), found)
        for body in (
            "Maintainers read this before a release.",
            "Read [the policy](other.md).",
            "Do not run this on Windows: [Limits](#limits).",
            "Document: A guide. Read it before every release. [Rules](#rules).",
            "Read [Results](#results) for the evidence and act on each failure.",
            "```text\n### 확인 기준\n```",
        ):
            with self.subTest(body=body):
                self.assertEqual(
                    [],
                    docs_a02b.pointer_findings(
                        "docs/a.md", outer.format(body), contract
                    ),
                )

    def test_only_a_completed_spec_package_keeps_a_pointer_section(self) -> None:
        text = (
            '---\nstatus: "{}"\n---\n## 문서 개요\n### 목적과 독자\n'
            "Content: [본문과 규칙](#본문과-규칙).\n## 내용 계약\n### 본문과 규칙\nA.\n"
        )
        package = "docs/03.specs/0001-example/"
        self.repository.write(package + "spec.md", text.format("approved"))
        task = package + "01.tasks/tsk-0001-example.md"
        self.repository.write(task, text.format("completed"))
        self.assertEqual([], self.repository.findings())
        self.repository.write(
            package + "01.tasks/tsk-0002-example.md", text.format("draft")
        )
        found = self.repository.findings()
        self.assertEqual(3, len(found), found)
        self.assertRejected("A02B_POINTER_SECTION")

    def test_archive_metadata_without_archived_at_is_rejected(self) -> None:
        self.repository.write(
            "docs/98.archive/01.superseded/old-policy.md",
            '---\ntitle: "Old policy"\nlifecycle: "deprecated"\n'
            'archive_reason: "Replaced by WS-PRC-0002"\nsuperseded_by: "WS-PRC-0002"\n---\n# Old policy\n',
        )
        self.assertRejected("A02B_ARCHIVE missing required field `archived_at`")

    def test_a_persistent_document_citing_a_stage02_payload_is_rejected(self) -> None:
        self.repository.write(
            "docs/02.architecture/02.decisions/0001-build.md",
            '---\ntitle: "Build"\nartifact_id: "ADR-0001"\n---\n# Build\n',
        )
        self.repository.write(
            "docs/00.workspace/03.process/release.md",
            "# Release\n\nSee [the build decision](../../02.architecture/02.decisions/0001-build.md).\n",
        )
        self.assertRejected("A02B_REFERENCE")

    def test_a_stage02_document_uses_its_registered_prefix(self) -> None:
        decision = "docs/02.architecture/02.decisions/0001-build.md"
        self.repository.write(decision, POLICY.format("ADR-0001"))
        self.repository.write(
            "docs/02.architecture/README.md",
            "# Architecture\n\n- [Hub](./README.md)\n",
        )
        self.repository.write(
            "docs/00.workspace/03.process/navigation.md",
            "# Navigation\n\n[Architecture hub](../../02.architecture/README.md)\n",
        )
        self.assertEqual([], self.repository.findings())
        self.repository.write(decision, POLICY.format("PROD-ADR-0001"))
        self.assertRejected("A02B_PREFIX")

    def test_a_workspace_decision_carries_its_file_number(self) -> None:
        decision = "docs/00.workspace/02.architecture/02.decisions/0001-search.md"
        self.repository.write(decision, POLICY.format("WS-ADR-0001"))
        self.assertEqual([], self.repository.findings())
        for wrong in ("WS-ADR-0002", "WS-AD-0001", "ADR-0001"):
            with self.subTest(wrong=wrong):
                self.repository.write(decision, POLICY.format(wrong))
                self.assertRejected("A02B_PREFIX")

    def test_a_valid_archive_record_passes(self) -> None:
        self.repository.write(
            "docs/98.archive/01.superseded/old-policy.md",
            '---\ntitle: "Old policy"\nlifecycle: "deprecated"\narchived_at: "2026-12-13"\n'
            'archive_reason: "Replaced by WS-PRC-0002"\nsuperseded_by: "none"\n---\n# Old policy\n',
        )
        self.assertEqual([], self.repository.findings())

    def test_an_archived_body_keeps_the_form_it_had(self) -> None:
        self.repository.write(
            "docs/98.archive/01.superseded/old-toolchain.md",
            '---\ntitle: "Old"\nlifecycle: "deprecated"\narchived_at: "2026-12-13"\n'
            'archive_reason: "Replaced"\nsuperseded_by: "none"\n---\n# Old\n\n'
            "## 문서 개요\n\n### 책임과 적용 범위\n\n"
            "Owner: A. Subject: B. Responsibility layer: `workspace`.\n\n"
            "## 내용 계약\n\n### 본문과 규칙\n\nRules.\n",
        )
        self.assertEqual([], self.repository.findings())

    def test_all_stage00_body_documents_carry_unique_a02b_ids(self) -> None:
        ids: dict[str, str] = {}
        ws_root = ROOT / "docs/00.workspace"
        for doc in sorted(ws_root.rglob("*.md")):
            if doc.name in {"README.md", "AGENTS.md", "CLAUDE.md"}:
                continue
            rel = doc.relative_to(ROOT).as_posix()
            fields = docs_a02b.parse_frontmatter(doc.read_text(encoding="utf-8"))
            identity = fields.get("artifact_id")
            self.assertIsInstance(identity, str, f"{rel} missing WS-*-#### artifact_id")
            assert isinstance(identity, str)
            self.assertTrue(
                identity.startswith("WS-"), f"{rel} has non-WS artifact_id {identity}"
            )
            self.assertNotIn(identity, ids, f"duplicate artifact_id {identity}")
            ids[identity] = rel
        self.assertGreaterEqual(len(ids), 19)
        self.assertEqual([], docs_a02b.findings(ROOT))


if __name__ == "__main__":
    unittest.main()
