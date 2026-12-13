"""Contract tests for A09 runner and Dependabot cooldown policy."""

from __future__ import annotations

import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[3]


class A09DependabotRunnerTests(unittest.TestCase):
    def test_dependabot_targets_main_and_enforces_npm_cooldowns(self) -> None:
        config = yaml.safe_load(
            (ROOT / ".github/dependabot.yml").read_text(encoding="utf-8")
        )
        updates = {entry["package-ecosystem"]: entry for entry in config["updates"]}
        self.assertIn("github-actions", updates)
        self.assertIn("npm", updates)
        for eco in ("github-actions", "npm"):
            self.assertEqual(updates[eco]["target-branch"], "main")
            self.assertGreaterEqual(updates[eco]["cooldown"]["default-days"], 7)
        npm_cooldown = updates["npm"]["cooldown"]
        self.assertGreaterEqual(npm_cooldown["semver-major-days"], 14)
        self.assertGreaterEqual(npm_cooldown["semver-minor-days"], 7)
        self.assertGreaterEqual(npm_cooldown["semver-patch-days"], 7)

    def test_public_derived_workflows_do_not_inherit_template_self_hosted_labels(
        self,
    ) -> None:
        for wf in sorted((ROOT / ".github/workflows").glob("*.yml")):
            text = wf.read_text(encoding="utf-8")
            self.assertNotIn("project-template-", text, msg=wf.name)


if __name__ == "__main__":
    unittest.main()
