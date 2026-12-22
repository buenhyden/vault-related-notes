"""A02B: prefix, required H4, archive fields and reference direction fail closed."""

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
TEMPLATES = json.loads(CONTRACT.read_text(encoding="utf-8"))[docs_a02b.SECTION][
    "templates"
]
QUALITY = "docs/99.templates/02.templates/00.workspace/ws-quality-standard.md"
ENVIRONMENT = "docs/99.templates/02.templates/00.workspace/ws-environment-spec.md"
DECISION = (
    "docs/99.templates/02.templates/02.architecture/product-architecture-decision.md"
)


def template(relative: str) -> str:
    return (ROOT / relative).read_text(encoding="utf-8")


class A02BRepository:
    """A disposable Git tree holding the real contract and the ten real forms."""

    def __init__(self) -> None:
        self._directory = tempfile.TemporaryDirectory()
        self.root = Path(self._directory.name)
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)
        for relative in (docs_a02b.CONTRACT, *TEMPLATES):
            destination = self.root / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / relative, destination)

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

    def test_the_current_repository_and_its_ten_templates_conform(self) -> None:
        self.assertEqual(10, len(TEMPLATES))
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
            template(QUALITY).replace('"WS-QUA-0001"', '"WS-PRC-0001"'),
        )
        self.assertRejected("A02B_PREFIX")

    def test_a_missing_required_h4_is_rejected(self) -> None:
        text = template(ENVIRONMENT)
        self.assertIn("#### 러너(Runner) 및 시크릿 경계\n", text)
        self.repository.write(
            "docs/00.workspace/05.environment/toolchain.md",
            text.replace("#### 러너(Runner) 및 시크릿 경계\n", ""),
        )
        self.assertRejected("A02B_MISSING_H4")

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

    def test_legacy_numbering_is_a_named_boundary_not_a_new_form_pass(self) -> None:
        self.repository.write(
            "docs/02.architecture/02.decisions/0001-build.md",
            '---\ntitle: "Build"\nartifact_id: "ADR-0001"\n---\n# Build\n',
        )
        self.repository.write(
            "docs/02.architecture/README.md",
            "# Architecture\n\n- [Hub](./README.md)\n",
        )
        self.repository.write(
            "docs/00.workspace/03.process/navigation.md",
            "# Navigation\n\n[Architecture hub](../../02.architecture/README.md)\n",
        )
        self.assertEqual([], self.repository.findings())
        self.repository.write(
            "docs/02.architecture/02.decisions/0002-bundle.md",
            template(DECISION).replace('"PROD-ADR-0001"', '"ADR-0002"'),
        )
        self.assertRejected("A02B_PREFIX")

    def test_a_valid_archive_record_passes(self) -> None:
        self.repository.write(
            "docs/98.archive/01.superseded/old-policy.md",
            '---\ntitle: "Old policy"\nlifecycle: "deprecated"\narchived_at: "2026-12-13"\n'
            'archive_reason: "Replaced by WS-PRC-0002"\nsuperseded_by: "none"\n---\n# Old policy\n',
        )
        self.assertEqual([], self.repository.findings())

    def test_an_archived_body_keeps_the_form_it_had(self) -> None:
        text = template(ENVIRONMENT).replace("#### 러너(Runner) 및 시크릿 경계\n", "")
        self.repository.write(
            "docs/98.archive/01.superseded/old-toolchain.md",
            text.replace(
                "---\n",
                '---\nlifecycle: "deprecated"\narchived_at: "2026-12-13"\n'
                'archive_reason: "Replaced"\nsuperseded_by: "none"\n',
                1,
            ),
        )
        found = self.repository.findings()
        self.assertFalse(any("A02B_MISSING_H4" in item for item in found), found)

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
