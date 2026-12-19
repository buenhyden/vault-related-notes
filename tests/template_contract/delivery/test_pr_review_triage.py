#!/usr/bin/env python3
"""Verify PR size and high-risk review triage classification."""

from __future__ import annotations

import json
from pathlib import Path
import shutil
import subprocess
import unittest

# scripts/ and tests/ trees whose contents its scans read (scripts/lib/test_impact.py).
SOURCE_TREES = ()

ROOT = Path(__file__).resolve().parents[3]
HELPER = ROOT / ".github/scripts/triage-pr-review.mjs"


class PrReviewTriageTests(unittest.TestCase):
    def test_size_excludes_lockfiles_and_flags_high_risk_surfaces(self) -> None:
        node = shutil.which("node")
        if node is None:
            self.skipTest("node is required to exercise triage-pr-review.mjs")
        script = (
            f"import {{ analyzePullRequestFiles, classifySize, isHighRiskPath, renderSummary }} "
            f"from {json.dumps(HELPER.as_uri())};\n"
            "const analysis = analyzePullRequestFiles([\n"
            "  { filename: 'package-lock.json', additions: 900, deletions: 200 },\n"
            "  { filename: 'src/core.ts', additions: 30, deletions: 10 },\n"
            "  { filename: '.github/workflows/ci-global.yml', additions: 5, deletions: 2 },\n"
            "]);\n"
            "console.log(JSON.stringify({\n"
            "  analysis,\n"
            "  summary: renderSummary(analysis),\n"
            "  sizes: [0, 50, 51, 150, 151, 400, 401, 800, 801].map(classifySize),\n"
            "  mainHighRisk: isHighRiskPath('src/main.ts'),\n"
            "  readmeHighRisk: isHighRiskPath('README.md'),\n"
            "}));\n"
        )
        result = subprocess.run(
            [node, "--input-type=module", "-e", script],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        payload = json.loads(result.stdout)
        self.assertEqual(47, payload["analysis"]["effectiveLines"])
        self.assertEqual(1100, payload["analysis"]["ignoredLines"])
        self.assertEqual("size/XS", payload["analysis"]["sizeLabel"])
        self.assertEqual(
            [".github/workflows/ci-global.yml"], payload["analysis"]["highRiskFiles"]
        )
        self.assertEqual(
            [
                "size/XS",
                "size/XS",
                "size/S",
                "size/S",
                "size/M",
                "size/M",
                "size/L",
                "size/L",
                "size/XL",
            ],
            payload["sizes"],
        )
        self.assertTrue(payload["mainHighRisk"])
        self.assertFalse(payload["readmeHighRisk"])
        self.assertIn("review/high-risk", payload["summary"])


if __name__ == "__main__":
    unittest.main()
