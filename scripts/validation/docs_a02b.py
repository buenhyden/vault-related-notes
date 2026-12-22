#!/usr/bin/env python3
"""Enforce the A02B architecture, template and archive contract.

The rules live in `a02b_architecture_archive_contract` and the payload
profiles of the adopted WORKSPACE-DOCUMENT-CORE 1.2.0 common contract; this
module reads them and never restates them. It runs five read-only checks:

1. folder path and `artifact_id` prefix agree;
2. each A02B `kind` carries its required H4 sections inside the common outer;
3. a Stage 98 payload carries the four archive fields;
4. persistent documents do not cite an existing Stage 02 or Stage 98 payload;
5. an optional outer section says something: it is neither empty nor only a
   link to its own payload. A completed Spec package keeps the form it had.

Frontmatter is read with a YAML safe loader, so the existing flat documents
(`scope: {"subject": ..., "layer": ...}`) and the A02B block form
(`scope:` with an indented `subject` and `layer`) parse to the same mapping.
Numbered documents written before P17 without an A02B `kind` keep their
legacy prefix as an explicit migration boundary rather than a pass of the
A02B rule.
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
from common_document import outer_order_findings
from markdown_links import local_markdown_link_paths

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

ROOT = Path(__file__).resolve().parents[2]
CONTRACT = "docs/99.templates/01.contracts/common-document-contract.json"
SECTION = "a02b_architecture_archive_contract"
PAYLOAD_PARENT = "내용 계약"
PAYLOAD_HEADING = "본문과 규칙"
VERSION = re.compile(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)")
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


def contract_template_paths(root: Path = ROOT) -> frozenset[str]:
    """The template forms the A02B contract registers, for inventory checks."""

    try:
        return frozenset(load_contract(root)[1].get("templates", {}))
    except (OSError, ValueError):
        return frozenset()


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


def headings(text: str) -> list[tuple[int, str]]:
    """Visible headings outside Frontmatter, fenced code and HTML comments."""

    return [
        (len(match[1]), match[2].rstrip("#").rstrip())
        for line in _visible(text).split("\n")
        if (match := HEADING.fullmatch(line))
    ]


def _a02b_kinds(section: dict) -> frozenset[str]:
    return frozenset(item["kind"] for item in section.get("templates", {}).values())


def _effective_a02b_kind(rel: str, fields: dict, section: dict) -> str | None:
    """Resolve the A02B kind from explicit `kind` or a migrated WS-*-#### `artifact_id`."""

    explicit = fields.get("kind")
    if explicit in _a02b_kinds(section):
        return str(explicit)
    identity = fields.get("artifact_id")
    if not (
        rel.startswith("docs/00.workspace/")
        and isinstance(identity, str)
        and identity.startswith("WS-")
    ):
        return None
    if rel == "docs/00.workspace/01.project/0002-glossary.md":
        return "workspace-glossary"
    mapping = (
        (
            "docs/00.workspace/02.architecture/01.descriptions/",
            "workspace-architecture-description",
        ),
        (
            "docs/00.workspace/02.architecture/02.decisions/",
            "workspace-architecture-decision",
        ),
        ("docs/00.workspace/01.project/", "workspace-project"),
        ("docs/00.workspace/03.process/", "workspace-process-policy"),
        ("docs/00.workspace/04.quality/", "workspace-quality-standard"),
        ("docs/00.workspace/05.environment/", "workspace-environment-spec"),
        ("docs/00.workspace/06.maintenance/", "workspace-maintenance-guide"),
    )
    for folder, kind in mapping:
        if rel.startswith(folder):
            return kind
    return None


def required_h4_findings(
    rel: str, text: str, kind: object, contract: dict
) -> list[str]:
    """The common outer is intact and its payload holds the kind's H4 sections."""

    profile = contract.get("payload_profiles", {}).get(kind)
    if not isinstance(profile, dict) or not profile.get("required_h4"):
        return [
            f"{rel}: A02B_UNKNOWN_KIND `{kind}` has no registered required H4 sections"
        ]
    found = headings(text)
    findings = [
        f"{rel}: A02B_OUTER {issue}"
        for issue in outer_order_findings(
            [item for item in found if item[0] in {2, 3}], contract
        )
    ]
    parent = child = None
    payload: list[str] = []
    for level, title in found:
        if level == 2:
            parent, child = title, None
        elif level == 3:
            child = title
        elif level == 4 and (parent, child) == (PAYLOAD_PARENT, PAYLOAD_HEADING):
            payload.append(title)
    position = 0
    for title in profile["required_h4"]:
        try:
            position = payload.index(title, position) + 1
        except (ValueError, TypeError):
            findings.append(
                f"{rel}: A02B_MISSING_H4 `{kind}` requires `#### {title}` under "
                f"`### {PAYLOAD_HEADING}` in its registered order"
            )
    return findings


def pointer_findings(rel: str, text: str, contract: dict) -> list[str]:
    """An optional outer H3 adds something the payload does not say."""

    if f"### {PAYLOAD_HEADING}" not in text:
        return []
    raw = text.replace("\r\n", "\n").split("\n")
    marks = [
        (index, match[2].rstrip("#").rstrip())
        for index, line in enumerate(_visible(text).split("\n"))
        if (match := HEADING.fullmatch(line)) and len(match[1]) in {2, 3}
    ]
    ends = [index for index, _ in marks[1:]] + [len(raw)]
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
    return findings


def _completed_packages(root: Path, paths: list[str]) -> frozenset[str]:
    """Spec packages whose Tasks are all completed: records nobody rewrites."""

    tasks: dict[str, list[bool]] = {}
    for rel in paths:
        if match := SPEC_TASK.match(rel):
            text = (root / rel).read_text(encoding="utf-8", errors="ignore")
            try:
                done = parse_frontmatter(text).get("status") == "completed"
            except (ValueError, TypeError):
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
    """The folder decides the `artifact_id` prefix; legacy is a named boundary."""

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
    new_form = fields.get("kind") in _a02b_kinds(section)
    if identity is None:
        return (
            [
                f"{rel}: A02B_PREFIX an A02B `kind` document under {folder} requires `artifact_id` `{prefix}####`"
            ]
            if new_form
            else []
        )
    identity = str(identity)
    if re.fullmatch(re.escape(prefix) + r"[0-9]{4}", identity):
        return []
    legacy = section.get("pre_p17_numbered_legacy_prefixes", {}).get(folder)
    if (
        not new_form
        and legacy
        and re.fullmatch(re.escape(legacy) + r"[0-9]{4}", identity)
    ):
        return []
    return [
        (
            f"{rel}: A02B_PREFIX `artifact_id` `{identity}` does not match the folder "
            f"prefix `{prefix}####` of {folder}"
        )
    ]


def _iso_date(value: object) -> bool:
    try:
        return isinstance(value, str) and date.fromisoformat(value).isoformat() == value
    except (ValueError, TypeError):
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
    except (ValueError, TypeError):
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


def template_findings(root: Path, contract: dict, section: dict) -> list[str]:
    """Each registered A02B template declares its kind, prefix, scope and H4s."""

    findings: list[str] = []
    lifecycle = contract["metadata"]["lifecycle"]["enum"]
    for rel, expected in sorted(section.get("templates", {}).items()):
        path = root / rel
        if not path.is_file():
            findings.append(f"{rel}: A02B_TEMPLATE registered template is missing")
            continue
        text = path.read_text(encoding="utf-8")
        try:
            fields = parse_frontmatter(text)
        except (ValueError, TypeError) as error:
            findings.append(f"{rel}: A02B_TEMPLATE {error}")
            continue
        for key in (
            "title",
            "version",
            "kind",
            "artifact_id",
            "owner",
            "lifecycle",
            "scope",
            "created",
            "updated",
        ):
            if not fields.get(key):
                findings.append(f"{rel}: A02B_TEMPLATE missing Frontmatter `{key}`")
        if fields.get("version") and not VERSION.fullmatch(str(fields["version"])):
            findings.append(f"{rel}: A02B_TEMPLATE `version` must be a strict X.Y.Z")
        if fields.get("kind") != expected["kind"]:
            findings.append(f"{rel}: A02B_TEMPLATE `kind` must be `{expected['kind']}`")
        identity = str(fields.get("artifact_id", ""))
        if not re.fullmatch(
            re.escape(expected["artifact_id_prefix"]) + r"[0-9]{4}", identity
        ):
            findings.append(
                f"{rel}: A02B_PREFIX template `artifact_id` `{identity}` must use "
                f"`{expected['artifact_id_prefix']}####`"
            )
        if fields.get("lifecycle") not in lifecycle:
            findings.append(
                f"{rel}: A02B_TEMPLATE `lifecycle` must be one of {lifecycle}"
            )
        scope = fields.get("scope")
        if not (
            isinstance(scope, dict)
            and set(scope) == {"subject", "layer"}
            and str(scope.get("subject", "")).strip()
            and scope.get("layer") == expected["scope_layer"]
        ):
            findings.append(
                f"{rel}: A02B_TEMPLATE `scope` needs only `subject` and layer "
                f"`{expected['scope_layer']}`"
            )
        if expected["scope_layer"] == "product" and not fields.get(
            "target_persistent_owner"
        ):
            findings.append(
                f"{rel}: A02B_TEMPLATE product template needs `target_persistent_owner`"
            )
        findings.extend(required_h4_findings(rel, text, fields.get("kind"), contract))
    return findings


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
    problems = template_findings(root, contract, section)
    templates = set(section.get("templates", {}))
    archive_root = section["archive_contract"]["root"]
    completed = _completed_packages(root, paths)
    seen_ws_ids: dict[str, str] = {}
    for rel in paths:
        text = (root / rel).read_text(encoding="utf-8", errors="ignore")
        if not rel.startswith((archive_root, *completed)):
            problems.extend(pointer_findings(rel, text, contract))
        if rel in templates:
            continue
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
        effective_kind = _effective_a02b_kind(rel, fields, section)
        if effective_kind is not None and not archived:
            problems.extend(required_h4_findings(rel, text, effective_kind, contract))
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
