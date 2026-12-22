"""Contract tests for Antigravity native hook projection (.agents/hooks.json)."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts/validation"))
import docs_ownership

ALLOWED_EVENTS = frozenset(
    {
        "SessionStart",
        "PreToolUse",
        "PostToolUse",
        "PreInvocation",
        "PostInvocation",
        "Stop",
    }
)
FORBIDDEN_TOKENS = (
    "auto_approve",
    "permissionOverrides",
    "BeforeAgent",
    "BeforeTool",
    "SessionEnd",
    "--provider gemini",
)


class AntigravityHooksTests(unittest.TestCase):
    def test_antigravity_hooks_use_supported_events_and_existing_handlers(self) -> None:
        raw = (ROOT / ".agents/hooks.json").read_text(encoding="utf-8")
        for token in FORBIDDEN_TOKENS:
            self.assertNotIn(token, raw)
        payload = json.loads(raw)
        self.assertTrue(payload)
        for definition in payload.values():
            for event_name, handlers in definition.items():
                self.assertIn(event_name, ALLOWED_EVENTS)
                # Only tool events nest their handlers under a matcher.
                if event_name in {"PreToolUse", "PostToolUse"}:
                    handlers = [e for group in handlers for e in group["hooks"]]
                for entry in handlers:
                    cmd = entry["command"]
                    self.assertTrue(cmd.startswith("python3 scripts/harness/"))
                    script_rel = cmd.split()[1]
                    self.assertTrue(
                        (ROOT / script_rel).is_file(),
                        f"missing hook handler {script_rel}",
                    )

    def test_ownership_registers_antigravity_hooks_projection(self) -> None:
        self.assertEqual(docs_ownership.findings(ROOT), [])

    def test_antigravity_workspace_rule_and_agent_projection_exist(self) -> None:
        rule_text = (ROOT / ".agents/rules/antigravity-workspace.md").read_text(
            encoding="utf-8"
        )
        self.assertIn("trigger: always_on", rule_text)
        self.assertIn("AGENTS.md", rule_text)
        agent_text = (ROOT / ".agents/agents/code-reviewer.md").read_text(
            encoding="utf-8"
        )
        self.assertIn("name: code-reviewer", agent_text)
        self.assertIn("../roles/code-reviewer.md", agent_text)


if __name__ == "__main__":
    unittest.main()
