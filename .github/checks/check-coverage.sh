#!/usr/bin/env bash
# SOURCE_TREES:

# Quality Check: Conditional Test Coverage Enforcement

set -euo pipefail

# An active implementation stack must provide a parseable coverage artifact
# and an explicit project threshold. The base Project-Template has no
# application stack, so coverage is not required until one is declared.

COVERAGE_THRESHOLD_CONFIGURED="${COVERAGE_THRESHOLD+x}"
COVERAGE_THRESHOLD="${COVERAGE_THRESHOLD:-}"
COVERAGE_FILE="${1:-${COVERAGE_FILE:-coverage/coverage.xml}}"
REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
# shellcheck source=../../scripts/lib/stack-discovery.sh
source "$REPO_ROOT/scripts/lib/stack-discovery.sh"

if stack_discovery_has_active_stack_roots "$REPO_ROOT"; then
  if [[ -z "$COVERAGE_THRESHOLD_CONFIGURED" ]]; then
    echo "QUALITY CHECK FAILED: COVERAGE_THRESHOLD must be configured for an active stack."
    exit 1
  fi
elif [[ ! -f "$COVERAGE_FILE" || -z "$COVERAGE_THRESHOLD_CONFIGURED" ]]; then
  echo "QUALITY CHECK SKIPPED: no active stack manifest found; coverage artifact and threshold are not required for the base template."
  exit 0
fi

if [[ ! -f "$COVERAGE_FILE" ]]; then
  echo "QUALITY CHECK FAILED: mandatory coverage report '$COVERAGE_FILE' was not found."
  exit 1
fi

python3 - "$COVERAGE_FILE" "$COVERAGE_THRESHOLD" "$REPO_ROOT/package.json" <<'PY'
from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from decimal import Decimal, InvalidOperation
from pathlib import Path


def fail(message: str) -> None:
    print(f"QUALITY CHECK FAILED: {message}")
    raise SystemExit(1)


def bounded_decimal(value: str, maximum: int, message: str) -> Decimal:
    try:
        number = Decimal(value)
    except InvalidOperation:
        fail(message)
    if not number.is_finite() or not 0 <= number <= maximum:
        fail(message)
    return number


def xml_counts(text: str) -> tuple[int, int]:
    try:
        root = ET.fromstring(text)
    except ET.ParseError:
        fail("coverage XML is malformed.")
    line_rate = root.get("line-rate")
    if line_rate is not None:
        bounded_decimal(line_rate, 1, "XML line-rate must be finite and within 0..1.")
    found = root.get("lines-valid", "")
    hit = root.get("lines-covered", "")
    if not re.fullmatch(r"[0-9]+", found) or int(found) == 0:
        fail("XML lines-valid must be a positive integer.")
    if not re.fullmatch(r"[0-9]+", hit) or int(hit) > int(found):
        fail("XML lines-covered must be between zero and lines-valid.")
    return int(found), int(hit)


def coverage_floors(manifest: Path) -> dict[str, Decimal]:
    """Read the files that `coverageFloors` in package.json judges on their own."""
    if not manifest.is_file():
        return {}
    try:
        data = json.loads(manifest.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        fail("package.json could not be read as JSON.")
    floors = data.get("coverageFloors", {}) if isinstance(data, dict) else {}
    message = "coverageFloors must map file paths to numbers within 0..100."
    if not isinstance(floors, dict):
        fail(message)
    return {
        path: bounded_decimal(json.dumps(floor), 100, message)
        for path, floor in floors.items()
    }


def lcov_counts(text: str, floors: dict[str, Decimal]) -> tuple[int, int]:
    found = hit = 0
    records = 0
    measured: dict[str, tuple[int, int]] = {}
    for record in re.split(r"(?m)^end_of_record\s*$", text):
        counts: dict[str, int] = {}
        lines = record.splitlines()
        for line in lines:
            if not line.startswith(("LF:", "LH:")):
                continue
            name, value = line.split(":", 1)
            if name in counts:
                fail("each LCOV record must contain one LF and one LH count.")
            if not re.fullmatch(r"[0-9]+", value):
                fail("LCOV line counts must be nonnegative integers.")
            counts[name] = int(value)
        if not counts and not any(line.startswith(("SF:", "DA:")) for line in lines):
            continue
        if set(counts) != {"LF", "LH"}:
            fail("each LCOV record must contain one LF and one LH count.")
        if counts["LH"] > counts["LF"]:
            fail("LCOV line counts must satisfy 0 <= LH <= LF.")
        records += 1
        source = next((line[3:] for line in lines if line.startswith("SF:")), "")
        source = source.strip().replace("\\", "/")
        if source in floors:
            if source in measured:
                fail(f"{source} must have one LCOV record.")
            measured[source] = (counts["LF"], counts["LH"])
            continue
        found += counts["LF"]
        hit += counts["LH"]
    if not records:
        fail("coverage evidence must be measured XML or LCOV.")
    if not found:
        fail("LCOV must contain a positive number of measured lines.")
    for path, floor in floors.items():
        file_found, file_hit = measured.get(path, (0, 0))
        if not file_found:
            fail(f"{path} has a coverage floor but no measured lines.")
        print(f"{path}: {Decimal(file_hit) * 100 / file_found:.2f}% (floor {floor:g}%)")
        if Decimal(file_hit) * 100 < floor * file_found:
            fail(f"{path} is below its {floor:g}% coverage floor.")
    return found, hit


minimum = bounded_decimal(
    sys.argv[2], 100, "coverage threshold must be finite and within 0..100."
)
try:
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
except (OSError, UnicodeError):
    fail("coverage report could not be read as UTF-8.")

floors = coverage_floors(Path(sys.argv[3]))
if text.lstrip().startswith("<"):
    if floors:
        fail("coverageFloors needs an LCOV report.")
    found, hit = xml_counts(text)
else:
    found, hit = lcov_counts(text, floors)
actual = Decimal(hit) * 100 / found
print(f"Required Coverage: {minimum:g}%")
print(f"Actual Coverage:   {actual:.2f}%")
# Compare counts before display rounding can promote a below-threshold report.
if Decimal(hit) * 100 < minimum * found:
    fail(f"Code coverage is below the {minimum:g}% minimum threshold.")

print("QUALITY CHECK PASSED: Code coverage meets the required standard.")
PY
