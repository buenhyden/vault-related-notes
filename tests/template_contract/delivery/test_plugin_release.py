"""Exercise the plugin release publication step without contacting GitHub."""

from __future__ import annotations

import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

import yaml

ROOT = Path(__file__).resolve().parents[3]
SOURCE_TREES = ()


class PluginReleaseTests(unittest.TestCase):
    def test_publication_requires_exact_draft_assets(self) -> None:
        workflow = yaml.safe_load(
            (ROOT / ".github/workflows/plugin-release.yml").read_text(encoding="utf-8")
        )
        steps = workflow["jobs"]["release"]["steps"]
        publication = next(
            step["run"] for step in steps if step["name"] == "Publish the release"
        )
        if os.name == "nt":
            git = shutil.which("git")
            self.assertIsNotNone(git)
            bash = str(Path(git).parent.parent / "bin" / "bash.exe")
        else:
            bash = shutil.which("bash")
        self.assertTrue(bash and Path(bash).is_file())

        for assets, corrupt, moved, expected in (
            ("main.js,manifest.json,styles.css", "0", "0", 0),
            ("main.js", "0", "0", 1),
            ("main.js,manifest.json,styles.css", "1", "0", 1),
            ("main.js,manifest.json,styles.css", "0", "1", 1),
        ):
            with (
                self.subTest(assets=assets, corrupt=corrupt, moved=moved),
                tempfile.TemporaryDirectory() as directory,
            ):
                root = Path(directory)
                for name in ("main.js", "manifest.json", "styles.css"):
                    (root / name).write_text(f"built {name}\n", encoding="utf-8")
                gh = root / "gh"
                gh.write_text(
                    '#!/usr/bin/env bash\nprintf "%s\\n" "$*" >> "$CALLS_FILE"\n'
                    'if [[ "$1" == api ]]; then\n'
                    '  if [[ -f tag-checked && "$MOVE_TAG" == 1 ]]; then\n'
                    '    printf "%s\\n" bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb\n'
                    '  else touch tag-checked; printf "%s\\n" "$GITHUB_SHA"; fi\n'
                    "  exit 0\n"
                    "fi\n"
                    'if [[ "$2" == view ]]; then printf "%s\\n" "$FAKE_ASSETS"; fi\n'
                    'if [[ "$2" == download ]]; then\n'
                    "  while (( $# )); do\n"
                    '    if [[ "$1" == --dir ]]; then dest="$2"; break; fi\n'
                    "    shift\n"
                    "  done\n"
                    '  cp main.js manifest.json styles.css "$dest"\n'
                    '  if [[ "$CORRUPT" == 1 ]]; then printf bad > "$dest/main.js"; fi\n'
                    "fi\n",
                    encoding="utf-8",
                )
                gh.chmod(0o755)
                calls = root / "calls.txt"
                env = {
                    **os.environ,
                    "PATH": str(root) + os.pathsep + os.environ.get("PATH", ""),
                    "CALLS_FILE": str(calls),
                    "FAKE_ASSETS": assets,
                    "CORRUPT": corrupt,
                    "MOVE_TAG": moved,
                    "GH_TOKEN": "synthetic",
                    "GITHUB_REPOSITORY": "example/project",
                    "GITHUB_SHA": "a" * 40,
                    "TAG": "1.2.3",
                }
                result = subprocess.run(
                    [bash, "-c", publication],
                    cwd=root,
                    env=env,
                    capture_output=True,
                    text=True,
                )
                self.assertEqual(expected, result.returncode, result.stderr)
                recorded = calls.read_text(encoding="utf-8").splitlines()
                self.assertTrue(recorded[0].startswith("api "))
                self.assertIn("--draft", recorded[1])
                self.assertTrue(recorded[2].startswith("release view "))
                self.assertEqual(
                    expected == 0, any("--draft=false" in line for line in recorded)
                )
