"""The required common/local owner views resolve through their own forms."""

from __future__ import annotations

from pathlib import Path
import unittest

from scripts.lib.document_contracts import resolve_profile
from scripts.lib.document_validation import validate_document
from scripts.lib.registry_parsing import load_registry_structure
from tests.template_contract.documents.test_form_contract import current_document

ROOT = Path(__file__).resolve().parents[3]
SOURCE_TREES = ("scripts/lib",)
OWNERS = {
    ".agents/knowledge/glossary.md": "governance:knowledge",
    "docs/00.workspace/01.project/0002-glossary.md": "governance:workspace-glossary",
    "docs/00.workspace/02.architecture/01.descriptions/0001-workspace-control-plane.md": "governance:workspace-architecture",
    "docs/00.workspace/02.architecture/02.decisions/0001-synthetic.md": "governance:workspace-decision",
    "docs/00.workspace/06.maintenance/0001-workspace-maintenance.md": "governance:workspace-maintenance",
}

OPTIONS = (
    "\n\n| Option | Benefit | Cost and Risk | Reason |\n| --- | --- | --- | --- |"
    "\n| One | Small | None | Fits |"
)


class WorkspaceOwnerProfileTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.registry, diagnostics = load_registry_structure(
            ROOT / "docs/99.templates/registry.json"
        )
        if cls.registry is None or diagnostics:
            raise AssertionError(diagnostics)

    def test_each_required_owner_resolves_to_its_own_profile(self) -> None:
        for path, expected in OWNERS.items():
            with self.subTest(path=path):
                profile, diagnostics = resolve_profile(
                    self.registry,
                    path=path,
                    fields={"type": OWNERS[path].replace(":", "/")},
                )
                self.assertEqual([], diagnostics)
                self.assertIsNotNone(profile)
                self.assertEqual(expected, profile.id)
                self.assertEqual(
                    "artifact" if "02.architecture" in path else "path",
                    profile.stable_identity.kind,
                )

    def test_active_owner_adoption_requires_registered_task_authorization(self) -> None:
        for path, expected in OWNERS.items():
            with self.subTest(path=path):
                profile, diagnostics = resolve_profile(
                    self.registry,
                    path=path,
                    fields={"type": expected.replace(":", "/")},
                )
                self.assertEqual([], diagnostics)
                self.assertIsNotNone(profile)
                self.assertEqual("draft", profile.initial_status)
                self.assertEqual(("active",), profile.authorized_initial_statuses)
                self.assertIn("initial_authorization", profile.optional_keys)
                self.assertEqual(
                    "stable-task-id", profile.scalar_formats["initial_authorization"]
                )
                self.assertNotIn("active", profile.transitions["draft"])
                self.assertIn("in-review", profile.transitions["draft"])
                self.assertIn("active", profile.transitions["in-review"])

    def test_workspace_models_do_not_acquire_product_identity_or_allocation(
        self,
    ) -> None:
        for path in tuple(OWNERS)[2:]:
            with self.subTest(path=path):
                profile, diagnostics = resolve_profile(
                    self.registry,
                    path=path,
                    fields={"type": OWNERS[path].replace(":", "/")},
                )
                self.assertEqual([], diagnostics)
                self.assertIsNotNone(profile)
                architecture = profile.profile != "workspace-maintenance"
                self.assertEqual(architecture, "artifact_id" in profile.required_keys)
                prefix = "WS-ADR" if "02.decisions" in path else "WS-AD"
                self.assertNotIn("Requirement Disposition", profile.required_sections)
                sections = [
                    (section.level, section.title) for section in profile.form_sections
                ] or [(2, title) for title in profile.required_sections]
                owner = (
                    "Ops Manager"
                    if profile.profile == "workspace-maintenance"
                    else "System Architect"
                )
                text = "\n".join(
                    [
                        "---",
                        'title: "Synthetic workspace view"',
                        'version: "1.0.0"',
                        f'type: "{profile.authored_type or profile.document_type + "/" + profile.profile}"',
                        'status: "active"',
                        f'owner: "{owner}"',
                        'updated: "2026-11-20"',
                        *([f'artifact_id: "{prefix}-0001"'] if architecture else []),
                        "---",
                        "# Synthetic workspace view",
                        *[
                            "#" * level
                            + " "
                            + title
                            + "\n\nActual model content and its bounded owner."
                            + (OPTIONS if title == "Considered Options" else "")
                            for level, title in sections
                        ],
                    ]
                )
                text = current_document(text, profile.id, path)
                self.assertEqual(
                    [], validate_document(self.registry, path=path, text=text)
                )
                required = profile.required_sections[0]
                changed = text.replace(
                    "#### " + required + "\n", "#### Other subject\n", 1
                )
                self.assertNotEqual(text, changed)
                self.assertIn(
                    "DOC_MISSING_SECTION",
                    {
                        d.code
                        for d in validate_document(
                            self.registry, path=path, text=changed
                        )
                    },
                )
                # Under A02B, workspace models may carry workspace-prefixed WS-* IDs
                # (never product AD-* IDs), and `layer` remains forbidden.
                from scripts.validation import docs_a02b

                _, a02b_section = docs_a02b.load_contract(ROOT)
                prefix_errors = docs_a02b.prefix_findings(
                    path, {"artifact_id": "AD-9999"}, a02b_section
                )
                self.assertTrue(
                    any("A02B_PREFIX" in err for err in prefix_errors),
                    prefix_errors,
                )
                layered = text.replace(
                    'status: "active"', 'status: "active"\nlayer: "architecture"', 1
                )
                self.assertIn(
                    "DOC_FORBIDDEN_KEY",
                    {
                        d.code
                        for d in validate_document(
                            self.registry, path=path, text=layered
                        )
                    },
                )

    def test_common_and_local_forms_require_only_their_owned_table(self) -> None:
        for path, expected in tuple(OWNERS.items())[:2]:
            with self.subTest(path=path):
                profile, diagnostics = resolve_profile(
                    self.registry,
                    path=path,
                    fields={"type": OWNERS[path].replace(":", "/")},
                )
                self.assertEqual([], diagnostics)
                self.assertIsNotNone(profile)
                own = (
                    "Repository Vocabulary"
                    if expected == "governance:knowledge"
                    else "Local Extensions"
                )
                other = (
                    "Local Extensions"
                    if own == "Repository Vocabulary"
                    else "Repository Vocabulary"
                )
                self.assertIn(own, profile.required_sections)
                self.assertNotIn(other, profile.required_sections)


if __name__ == "__main__":
    unittest.main()
