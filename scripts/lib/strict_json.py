#!/usr/bin/env python3
"""Strict JSON decoding shared by the memory store and workspace validators."""

from __future__ import annotations

import json


def _unique_json_object(pairs: list[tuple[str, object]]) -> dict[str, object]:
    result: dict[str, object] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def load_strict_json_bytes(raw: bytes) -> object:
    """Decode strict UTF-8 JSON while rejecting duplicates and constants."""

    def reject_constant(value: str) -> object:
        raise ValueError(f"non-finite JSON constant: {value}")

    return json.loads(
        raw.decode("utf-8"),
        object_pairs_hook=_unique_json_object,
        parse_constant=reject_constant,
    )
