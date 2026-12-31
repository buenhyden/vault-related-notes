#!/usr/bin/env python3
"""Enforce the A02B architecture, outer-section and archive contract.

The rules live in `a02b_architecture_archive_contract` and the heading rules
of the adopted WORKSPACE-DOCUMENT-CORE common contract; this module reads
them and never restates them. It runs four read-only checks:

1. folder path and `artifact_id` prefix agree, and in `docs/00.workspace/` the number
   is the one of the file name;
2. a Stage 98 payload carries the four archive fields;
3. persistent documents do not cite an existing Stage 02 or Stage 98 payload;
4. an optional outer section says something new: it is not empty, not only a
   link to its own payload, not a copy of the front matter, and not a second
   heading for a section the payload has. A completed Spec package keeps the
   form it had.

Frontmatter is read with a YAML safe loader, so the existing flat documents
(`scope: {"subject": ..., "layer": ...}`) and the A02B block form
(`scope:` with an indented `subject` and `layer`) parse to the same mapping.
"""

from __future__ import annotations

import json
import posixpath
import re
import subprocess
import sys
from datetime import date, datetime
from pathlib import Path, PurePosixPath

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
from markdown_links import local_markdown_link_paths

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

ROOT = Path(__file__).resolve().parents[2]
CONTRACT = "docs/99.templates/01.contracts/common-document-contract.json"
SECTION = "a02b_architecture_archive_contract"
PAYLOAD_HEADING = "본문과 규칙"
SPEC_TASK = re.compile(r"(docs/03\.specs/[0-9]{4}-[^/]+/)01\.tasks/")
# Only links to the same document, with or without a label that the 1.1.1
# wrapper generated. A free label may be a real instruction, so it passes.
_LINK = r"\[[^\]\n]+\]\(#[^)\s]+\)"
POINTER = re.compile(
    r"(?:(?:Document|문서): [^\n.]+\. )?(?:[-*] )?"
    r"(?:(?:Purpose and readers|Inputs and assumptions|Application"
    r"|Verification and decisions|Related documents|Recorded sources|Content|내용"
    r"|목적과 독자|입력과 전제|적용 방법|확인 기준|관련 문서|외부 근거): )?"
    rf"{_LINK}(?:(?:,\s*|\s+)(?:[-*] )?{_LINK})*\.?"
)
# The sentence that the earlier wrapper copied from the front matter.
# A captured value holds no sentence of its own, so an added rule never matches.
_VALUE = r"(?:(?!\. )[^\n])+"
RESTATEMENT = re.compile(
    rf"(?:Owner|소유자): {_VALUE}\. (?:Subject|대상): {_VALUE}\. "
    r"(?:Responsibility layer|책임 계층): `[a-z]+`\."
)
FENCE = re.compile(r"(?ms)^ {0,3}(```|~~~).*?^ {0,3}\1[^\n]*$")
COMMENT = re.compile(r"(?s)<!--.*?-->")
HEADING = re.compile(r"^(#{1,6})[ \t]+(.+?)[ \t]*$")
CODE_PATH = re.compile(r"`((?:\.{1,2}/|docs/|\.agents/)[^`\s]+)`")


def load_contract(root: Path = ROOT) -> tuple[dict, dict]:
    """Return the common contract and its A02B section, failing closed."""

    contract = json.loads((root / CONTRACT).read_text(encoding="utf-8"))
    section = contract.get(SECTION)
    if not isinstance(section, dict):
        raise TypeError(f"{CONTRACT}: the {SECTION} section is missing")
    return contract, section


def _plain(value: object) -> object:
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    if isinstance(value, dict):
        return {str(key): _plain(item) for key, item in value.items()}
    if isinstance(value, list):
        return [_plain(item) for item in value]
    return value


def parse_frontmatter(text: str) -> dict:
    """Read flat or A02B block Frontmatter into one plain mapping."""

    text = text.replace("\r\n", "\n")
    if not text.startswith("---\n"):
        raise ValueError("document does not start with a Frontmatter delimiter")
    end = text.find("\n---\n", 3)
    if end < 0:
        raise ValueError("Frontmatter has no closing delimiter")
    try:
        value = yaml.safe_load(text[4:end])
    except yaml.YAMLError as error:
        raise ValueError(f"Frontmatter is not valid YAML ({error})") from error
    if not isinstance(value, dict):
        raise TypeError("Frontmatter must be a mapping")
    return _plain(value)


def _visible(text: str) -> str:
    """The text with Frontmatter, fenced code and HTML comments blanked."""

    text = text.replace("\r\n", "\n")
    if text.startswith("---\n") and (end := text.find("\n---\n", 3)) >= 0:
        text = "\n" * text[: end + 5].count("\n") + text[end + 5 :]

    def blank(match: re.Match[str]) -> str:
        return "\n" * match.group(0).count("\n")

    return COMMENT.sub(blank, FENCE.sub(blank, text))


def pointer_findings(rel: str, text: str, contract: dict) -> list[str]:
    """An optional outer H3 adds something the payload does not say."""

    if f"### {PAYLOAD_HEADING}" not in text:
        return []
    same_meaning = contract["same_meaning_payload_headings"]
    raw = text.replace("\r\n", "\n").split("\n")
    titles = [
        (index, len(match[1]), match[2].rstrip("#").rstrip())
        for index, line in enumerate(_visible(text).split("\n"))
        if (match := HEADING.fullmatch(line))
    ]
    marks = [(index, title) for index, level, title in titles if level in {2, 3}]
    ends = [index for index, _ in marks[1:]] + [len(raw)]
    payload = {
        title
        for (start, outer), end in zip(marks, ends)
        if outer == PAYLOAD_HEADING
        for index, level, title in titles
        if start < index < end and level > 3
    }
    findings = []
    for (start, title), end in zip(marks, ends):
        if title not in contract["optional_headings"]:
            continue
        # Fenced text counts as content, so only comments are removed here.
        body = COMMENT.sub("", "\n".join(raw[start + 1 : end])).strip()
        if not body or POINTER.fullmatch(body):
            findings.append(
                f"{rel}: A02B_POINTER_SECTION `### {title}` is empty or only links "
                "to its own document; remove it"
            )
        elif RESTATEMENT.fullmatch(body):
            findings.append(
                f"{rel}: A02B_RESTATED_METADATA `### {title}` only repeats the "
                "front matter; remove it"
            )
        elif repeated := payload.intersection(same_meaning[title]):
            findings.append(
                f"{rel}: A02B_REPEATED_HEADING `### {title}` has the meaning of "
                f"`{sorted(repeated)[0]}` in the payload; merge them"
            )
    return findings


def _completed_packages(root: Path, paths: list[str]) -> frozenset[str]:
    """Spec packages whose Tasks are all completed: records nobody rewrites."""

    tasks: dict[str, list[bool]] = {}
    for rel in paths:
        if match := SPEC_TASK.match(rel):
            text = (root / rel).read_text(encoding="utf-8", errors="ignore")
            try:
                done = parse_frontmatter(text).get("status") == "completed"
            except ValueError, TypeError:
                done = False
            tasks.setdefault(match[1], []).append(done)
    return frozenset(package for package, done in tasks.items() if all(done))


def _folder_rule(rel: str, rules: dict) -> tuple[str, str] | None:
    matches = [folder for folder in rules if rel.startswith(folder)]
    if not matches:
        return None
    folder = max(matches, key=len)
    return folder, rules[folder]


def prefix_findings(rel: str, fields: dict, section: dict) -> list[str]:
    """The folder decides the `artifact_id` prefix."""

    if (
        PurePosixPath(rel).name
        in section["reference_boundary"]["standing_router_filenames"]
    ):
        return []
    rule = _folder_rule(rel, section["folder_prefix_rules"])
    if rule is None:
        return []
    folder, prefix = rule
    identity = fields.get("artifact_id")
    if identity is None:
        return []
    identity = str(identity)
    if re.fullmatch(re.escape(prefix) + r"[0-9]{4}", identity):
        number = PurePosixPath(rel).name[:4]
        if not prefix.startswith("WS-") or identity == prefix + number:
            return []
        return [
            f"{rel}: A02B_PREFIX `artifact_id` `{identity}` does not match the file "
            f"number `{number}`"
        ]
    return [
        (
            f"{rel}: A02B_PREFIX `artifact_id` `{identity}` does not match the folder "
            f"prefix `{prefix}####` of {folder}"
        )
    ]


def _iso_date(value: object) -> bool:
    try:
        return isinstance(value, str) and date.fromisoformat(value).isoformat() == value
    except ValueError, TypeError:
        return False


def archive_findings(rel: str, fields: dict, section: dict) -> list[str]:
    """A Stage 98 payload is deprecated and names when, why and its successor."""

    archive = section["archive_contract"]
    if not rel.startswith(archive["root"]) or rel in archive["excluded_files"]:
        return []
    findings = [
        f"{rel}: A02B_ARCHIVE missing required field `{key}`"
        for key in archive["required_fields"]
        if key not in fields
    ]
    if "lifecycle" in fields and fields["lifecycle"] != archive["required_lifecycle"]:
        findings.append(
            f"{rel}: A02B_ARCHIVE `lifecycle` must be `{archive['required_lifecycle']}`"
        )
    if "archived_at" in fields and not _iso_date(fields["archived_at"]):
        findings.append(f"{rel}: A02B_ARCHIVE `archived_at` must be a YYYY-MM-DD date")
    if "archive_reason" in fields and not str(fields["archive_reason"]).strip():
        findings.append(f"{rel}: A02B_ARCHIVE `archive_reason` must not be empty")
    successor = fields.get("superseded_by")
    if "superseded_by" in fields and not (
        (isinstance(successor, str) and successor.strip())
        or (
            isinstance(successor, list)
            and successor
            and all(isinstance(item, str) and item.strip() for item in successor)
        )
    ):
        findings.append(
            f"{rel}: A02B_ARCHIVE `superseded_by` must name an artifact_id or `none`"
        )
    return findings


def reference_findings(root: Path, rel: str, text: str, section: dict) -> list[str]:
    """A persistent document cites no existing Stage 02 or Stage 98 payload."""

    boundary = section["reference_boundary"]
    if not rel.startswith(tuple(boundary["persistent_roots"])):
        return []
    try:
        links = local_markdown_link_paths(text)
    except ValueError, TypeError:
        return [f"{rel}: A02B_REFERENCE Markdown links cannot be read"]
    candidates = [(link, False) for link in links]
    candidates += [(span, True) for span in CODE_PATH.findall(COMMENT.sub("", text))]
    findings: set[str] = set()
    parent = PurePosixPath(rel).parent.as_posix()
    for destination, code in candidates:
        destination = destination.split("#", 1)[0].rstrip(".,;:")
        if not destination or any(mark in destination for mark in "*<>{}$"):
            continue
        if destination.startswith("/"):
            target = destination.lstrip("/")
        elif code and destination.startswith(("docs/", ".agents/")):
            target = destination
        else:
            target = posixpath.join(parent, destination)
        target = posixpath.normpath(target)
        if (
            target.startswith(tuple(boundary["forbidden_existing_file_roots"]))
            and PurePosixPath(target).name not in boundary["standing_router_filenames"]
            and (root / target).is_file()
        ):
            findings.add(
                f"{rel}: A02B_REFERENCE persistent document cites existing payload "
                f"`{target}`; promote its durable meaning to a persistent owner instead"
            )
    return sorted(findings)


def _repository_paths(root: Path) -> list[str]:
    listed = subprocess.run(
        [
            "git",
            "-C",
            str(root),
            "ls-files",
            "-z",
            "--cached",
            "--others",
            "--exclude-standard",
        ],
        capture_output=True,
        check=False,
    )
    if listed.returncode:
        raise RuntimeError("A02B checks need the repository file inventory")
    return sorted(
        path
        for path in listed.stdout.decode("utf-8").split("\0")
        if path.endswith(".md") and (root / path).is_file()
    )


def findings(root: Path = ROOT) -> list[str]:
    try:
        contract, section = load_contract(root)
        paths = _repository_paths(root)
    except (OSError, ValueError, RuntimeError) as error:
        return [f"A02B contract checks are unavailable: {error}"]
    problems: list[str] = []
    archive_root = section["archive_contract"]["root"]
    completed = _completed_packages(root, paths)
    seen_ws_ids: dict[str, str] = {}
    for rel in paths:
        text = (root / rel).read_text(encoding="utf-8", errors="ignore")
        if not rel.startswith((archive_root, *completed)):
            problems.extend(pointer_findings(rel, text, contract))
        problems.extend(reference_findings(root, rel, text, section))
        governed = _folder_rule(rel, section["folder_prefix_rules"]) is not None
        archived = rel.startswith(archive_root)
        if not (governed or archived):
            continue
        name = PurePosixPath(rel).name
        if (
            name in section["reference_boundary"]["standing_router_filenames"]
            and not archived
        ):
            continue
        try:
            fields = parse_frontmatter(text)
        except (ValueError, TypeError) as error:
            if archived and rel not in section["archive_contract"]["excluded_files"]:
                problems.append(f"{rel}: A02B_ARCHIVE {error}")
            continue
        problems.extend(prefix_findings(rel, fields, section))
        problems.extend(archive_findings(rel, fields, section))
        identity = fields.get("artifact_id")
        if (
            rel.startswith("docs/00.workspace/")
            and isinstance(identity, str)
            and identity.startswith("WS-")
        ):
            if identity in seen_ws_ids:
                problems.append(
                    f"{rel}: A02B_DUPLICATE_ID `artifact_id` `{identity}` is already owned by `{seen_ws_ids[identity]}`"
                )
            else:
                seen_ws_ids[identity] = rel
    return problems


def main(argv: list[str] | None = None) -> int:
    import argparse

    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--root", type=Path, default=ROOT)
    arguments = parser.parse_args(argv)
    problems = findings(arguments.root.resolve())
    for problem in problems:
        print(f"- {problem}")
    print(
        "A02B contract validation failed."
        if problems
        else "A02B contract validation passed."
    )
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
