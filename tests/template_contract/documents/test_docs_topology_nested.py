"""Require nested active-stage routers through the public topology owner."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
from unittest import mock

from scripts.validation import docs_topology


class DocsTopologyNestedTests(unittest.TestCase):
    def test_incident_router_is_required_beneath_operations(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for stage in docs_topology.ALLOWED_DOC_DIRS:
                router = root / "docs" / stage / "README.md"
                router.parent.mkdir(parents=True)
                router.write_text("# Router\n", encoding="utf-8")
            incident_router = root / "docs/05.operations/04.incidents/README.md"
            incident_router.parent.mkdir()
            with mock.patch.object(docs_topology, "ROOT", root):
                missing = docs_topology.validate_top_level_docs_structure()
                incident_router.write_text("# Incidents\n", encoding="utf-8")
                present = docs_topology.validate_top_level_docs_structure()
        self.assertTrue(
            any(
                "docs/05.operations/04.incidents/README.md" in issue
                for issue in missing
            ),
            missing,
        )
        self.assertEqual([], present)

    def test_assets_beside_documents_hold_only_svg(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            assets = root / "docs/02.architecture/01.descriptions/assets"
            assets.mkdir(parents=True)
            (assets / "a-flow.svg").write_text("<svg/>", encoding="utf-8")
            with mock.patch.object(docs_topology, "ROOT", root):
                only_svg = docs_topology.validate_docs_subfolder_registry()
                (assets / "a-flow.png").write_bytes(b"")
                mixed = docs_topology.validate_docs_subfolder_registry()
        self.assertEqual([], only_svg)
        self.assertEqual(1, len(mixed), mixed)


if __name__ == "__main__":
    unittest.main()
