"""Diagram blocks: a Mermaid source comment and the SVG exported from it (R82)."""

from __future__ import annotations

import os
from pathlib import Path
import re
from xml.etree import ElementTree  # noqa: S405 - compare() refuses a DTD first

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

DIAGRAM_ROOTS = ("docs/00.workspace/", "docs/02.architecture/")
MAX_NODES = 9

# The one HTML comment a governed document keeps. A malformed block does not match,
# so the document contract check still reports it as an authoring comment.
DIAGRAM_BLOCK = re.compile(
    r'^<!-- DIAGRAM:START id="(?P<id>[a-z0-9]+(?:-[a-z0-9]+)*)" type="[a-z-]+"\n'
    r"mermaid:\n(?P<source>(?:(?!-->|<!--)[\s\S])+?)\n-->\n\n"
    r"(?P<image>!\[[^\]\n]+\]\(assets/(?P=id)\.svg\))\n\n"
    r"<!-- DIAGRAM:END -->$",
    re.M,
)
FENCED = re.compile(r"(?ms)^ {0,3}(`{3,}+|~{3,}+)[^\n]*\n.*?^ {0,3}\1[`~]*[ \t]*$")
NODE = r'(\w+)(?:\["([^"]+)"\])?'
FLOW_LINE = re.compile(rf"{NODE}(?:\s*==>\s*(?:\|([^|]+)\|\s*)?{NODE})?")
PARTICIPANT = re.compile(r"participant (\w+)(?: as (.+))?")
MESSAGE = re.compile(r"(\w+)->>(\w+): (.+)")
FRAGMENT = re.compile(r"(?:opt|alt|else|loop) (.+)|end")


def _read_source(source: str) -> tuple[set[str], set[str], int | None, list[str]]:
    """Return nodes, labels, flowchart edge count (else None) and unreadable lines."""
    kind, *lines = [line.strip() for line in source.strip().splitlines()] or [""]
    lines = [line for line in lines if line]
    flow = re.fullmatch(r"flowchart (?:LR|TD|TB)", kind)
    if not flow and kind != "sequenceDiagram":
        return set(), set(), None, [kind]
    nodes: dict[str, str] = {}
    labels: set[str] = set()
    edges = 0
    unread = []
    for line in lines:
        if flow and (match := FLOW_LINE.fullmatch(line)):
            first, first_label, edge_label, second, second_label = match.groups()
            for name, label in ((first, first_label), (second, second_label)):
                if name and (label or name not in nodes):
                    nodes[name] = label or name
            labels.update({edge_label} - {None})
            edges += second is not None
        elif not flow and (match := PARTICIPANT.fullmatch(line)):
            nodes[match[1]] = match[2] or match[1]
        elif not flow and (match := MESSAGE.fullmatch(line)):
            for name in match.group(1, 2):
                nodes.setdefault(name, name)
            labels.add(match[3])
            edges += 1
        elif not flow and (match := FRAGMENT.fullmatch(line)):
            labels.update({match[1]} - {None})
        else:
            unread.append(line)
    for label in nodes.values():
        labels.update(part.strip() for part in label.split("<br/>"))
    return set(nodes), labels, edges if flow else None, unread


def compare(source: str, svg: str) -> list[str]:
    """Return where an SVG no longer shows its Mermaid source."""
    # ponytail: a moved arrow, and a message removed from a sequence source, need
    # review; a sequence SVG has a legend and sublabels its source does not name.
    nodes, labels, edges, unread = _read_source(source)
    found = [f"unsupported Mermaid line: {line}" for line in unread]
    if len(nodes) > MAX_NODES:
        found.append(f"{len(nodes)} nodes; at most {MAX_NODES}")
    # Entities are declared only in a DTD, so refusing one rules out their expansion.
    if "<!DOCTYPE" in svg:
        return [*found, "SVG declares a DOCTYPE"]
    try:
        elements = list(ElementTree.fromstring(svg).iter())  # noqa: S314 - no DTD
    except ElementTree.ParseError:
        return [*found, "SVG is not well-formed"]
    drawn = {
        " ".join("".join(element.itertext()).split())
        for element in elements
        if element.tag.endswith("}text")
    }
    found += [
        f"label missing from the SVG: {label}" for label in sorted(labels - drawn)
    ]
    if edges is not None:
        found += [f"label only in the SVG: {label}" for label in sorted(drawn - labels)]
        arrows = sum("marker-end" in element.attrib for element in elements)
        if arrows != edges:
            found.append(f"{arrows} arrows in the SVG; {edges} in the source")
    return found


def diagram_findings(root: Path) -> list[str]:
    """Return every diagram defect of the stages that own diagrams."""
    found: list[str] = []
    seen: dict[str, str] = {}
    shown: set[Path] = set()
    exported: set[Path] = set()
    for stage in DIAGRAM_ROOTS:
        for current, _, names in os.walk(root / stage):
            folder = Path(current)
            for name in sorted(names):
                path = folder / name
                if folder.name == "assets" and path.suffix == ".svg":
                    exported.add(path)
                if path.suffix != ".md":
                    continue
                relative = path.relative_to(root).as_posix()
                try:
                    text = FENCED.sub("", path.read_text(encoding="utf-8"))
                except UnicodeDecodeError:
                    found.append(f"{relative}: document is not UTF-8")
                    continue
                for match in DIAGRAM_BLOCK.finditer(text):
                    identity = match["id"]
                    if identity in seen:
                        found.append(
                            f"{relative}: {identity}: id used in {seen[identity]}"
                        )
                    seen[identity] = relative
                    svg = folder / "assets" / f"{identity}.svg"
                    shown.add(svg)
                    if svg.is_symlink() or svg.parent.is_symlink() or not svg.is_file():
                        found.append(f"{relative}: {identity}: SVG is missing")
                        continue
                    try:
                        drift = compare(
                            match["source"], svg.read_text(encoding="utf-8")
                        )
                    except UnicodeDecodeError:
                        drift = ["SVG is not UTF-8"]
                    found += [f"{relative}: {identity}: {item}" for item in drift]
    found += [
        f"{path.relative_to(root).as_posix()}: no document shows this SVG"
        for path in sorted(exported - shown)
    ]
    return found


def without_sources(path: str, body: str) -> str:
    """Drop the Mermaid source comments, which are not authoring comments."""

    if not path.startswith(DIAGRAM_ROOTS):
        return body
    return DIAGRAM_BLOCK.sub(r"\g<image>", body)


def report_diagrams(root: Path) -> int:
    """Print every diagram defect and return how many there are."""

    findings = diagram_findings(root)
    for finding in findings:
        print(f"  ERROR: DIAGRAM: {finding}")
    return len(findings)
