"""A diagram block is the only HTML comment a governed document may keep."""

from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from scripts.lib.diagram_blocks import (
    compare,
    diagram_findings,
    source_digest,
    without_sources,
)
from scripts.lib.document_projection import _markdown_projection

ROOT = Path(__file__).resolve().parents[3]
FLOW = 'flowchart LR\n    a["One<br/>x"] ==>|GO| b["Two"]'
SVG = (
    f'<svg xmlns="http://www.w3.org/2000/svg" data-mermaid="{source_digest(FLOW)}">'
    '<path marker-end="url(#a)"/>'
    "<text>One</text><text>x</text><text>GO</text><text>Two</text></svg>"
)
BLOCK = """<!-- DIAGRAM:START id="a-flow" type="process"
mermaid:
sequenceDiagram
    A->>B: call
-->

![A calls B](03.diagrams/a-flow.svg)

<!-- DIAGRAM:END -->"""


def has_comment(body: str, path: str = "docs/02.architecture/a.md") -> bool:
    return _markdown_projection(without_sources(path, body))[1]


class DiagramBlockTests(unittest.TestCase):
    def test_a_well_formed_block_is_not_an_authoring_comment(self) -> None:
        self.assertFalse(has_comment(f"Text\n\n{BLOCK}\n\nText\n"))
        self.assertFalse(has_comment(f"{BLOCK}\n\n{BLOCK}\n"))
        self.assertTrue(has_comment(BLOCK, "docs/03.specs/a.md"))

    def test_any_other_comment_is_still_reported(self) -> None:
        for name, body in {
            "plain comment": "<!-- note -->",
            "comment beside a block": f"{BLOCK}\n\n<!-- note -->",
            "image of another id": BLOCK.replace(
                "03.diagrams/a-flow", "03.diagrams/b-flow"
            ),
            "no source": BLOCK.replace("mermaid:\n", ""),
            "no end": BLOCK.replace("<!-- DIAGRAM:END -->", ""),
            "source closes the comment": BLOCK.replace("A->>B", "A-->>B"),
        }.items():
            with self.subTest(name):
                self.assertTrue(has_comment(body))

    def test_the_repository_diagrams_match_their_svg(self) -> None:
        self.assertEqual([], diagram_findings(ROOT))

    def test_compare_reports_each_kind_of_drift(self) -> None:
        self.assertEqual([], compare(FLOW, SVG))
        many = "\n".join(f'    n{i}["N{i}"]' for i in range(10))
        for expected, source, svg in (
            ("label missing", FLOW.replace("Two", "Three"), SVG),
            ("source changed", FLOW.replace("a[", "c["), SVG),
            ("label only", FLOW, SVG.replace("</svg>", "<text>Old</text></svg>")),
            ("1 arrows", FLOW + "\n    b ==> a", SVG),
            ("10 nodes", f"flowchart LR\n{many}", SVG),
            ("unsupported", FLOW + "\n    a --- b", SVG),
            ("well-formed", FLOW, "<svg>"),
            ("DOCTYPE", FLOW, f'<!DOCTYPE svg [<!ENTITY a "b">]>{SVG}'),
            (
                "label only",
                f"\n  {FLOW}",
                SVG.replace("</svg>", "<text>Old</text></svg>"),
            ),
            ("unsupported", " ", SVG),
            ("label missing", "sequenceDiagram\n    A->>B: call", SVG),
        ):
            with self.subTest(expected):
                self.assertTrue(any(expected in f for f in compare(source, svg)))

    def test_an_svg_that_is_not_utf8_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root / "docs/02.architecture"
            (folder / "03.diagrams").mkdir(parents=True)
            (folder / "03.diagrams/a-flow.svg").write_bytes(b"\xff\xfe")
            (folder / "README.md").write_text("`a-flow`", encoding="utf-8")
            (folder / "a.md").write_text(
                f"##### Normal Flow\n\n{BLOCK}", encoding="utf-8"
            )
            found = diagram_findings(root)
        self.assertEqual(1, len(found), found)
        self.assertIn("not UTF-8", found[0])

    def test_a_document_that_is_not_utf8_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "docs/02.architecture").mkdir(parents=True)
            (root / "docs/02.architecture/a.md").write_bytes(b"\xff\xfe")
            found = diagram_findings(root)
        self.assertEqual(["docs/02.architecture/a.md: document is not UTF-8"], found)

    def test_missing_unused_and_repeated_diagrams_are_reported(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root / "docs/02.architecture"
            (folder / "03.diagrams").mkdir(parents=True)
            (folder / "03.diagrams/unused.svg").write_text(SVG, encoding="utf-8")
            (folder / "a.md").write_text(f"{BLOCK}\n\n{BLOCK}\n", encoding="utf-8")
            (folder / "b.md").write_text(
                f"````\n```\n```\n{BLOCK}\n````\n", encoding="utf-8"
            )
            found = "\n".join(diagram_findings(root))
        self.assertEqual(2, found.count("SVG is missing"), found)
        self.assertEqual(1, found.count("id used in"), found)
        self.assertEqual(1, found.count("no document shows"), found)

    def test_folder_section_and_index_follow_the_type(self) -> None:
        source = "sequenceDiagram\n    A->>B: call"
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" data-mermaid="'
            f'{source_digest(source)}"><text>A</text><text>B</text>'
            "<text>call</text></svg>"
        )
        link = BLOCK.replace("](03.", "](../03.")
        good = f"#### Structure\n\n#### Runtime\n\n##### Search\n\n{link}\n"
        for expected, name, body, index in (
            (None, "01.descriptions", good, "`a-flow`"),
            ("belongs in", "01.descriptions", good.replace("Runtime", "X"), "`a-flow`"),
            (
                "unknown type",
                "01.descriptions",
                good.replace("process", "x"),
                "`a-flow`",
            ),
            ("not in the architecture README", "01.descriptions", good, ""),
            (
                "SVG is not in",
                "01.descriptions",
                good.replace("../03.", "03."),
                "`a-flow`",
            ),
            ("a decision shows no", "02.decisions", good, "`a-flow`"),
        ):
            with self.subTest(expected), tempfile.TemporaryDirectory() as directory:
                home = Path(directory) / "docs/00.workspace/02.architecture"
                (home / name).mkdir(parents=True)
                (home / "03.diagrams").mkdir()
                (home / "03.diagrams/a-flow.svg").write_text(svg, encoding="utf-8")
                (home / "README.md").write_text(index, encoding="utf-8")
                (home / name / "0001-a.md").write_text(body, encoding="utf-8")
                found = diagram_findings(Path(directory))
                self.assertEqual(0 if expected is None else 1, len(found), found)
                self.assertIn(expected or "", "".join(found))


if __name__ == "__main__":
    unittest.main()
