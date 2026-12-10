"""Windows Git Bash preserves Python output apart from CRLF line endings."""

from __future__ import annotations

import os
from pathlib import Path
import shutil
import subprocess
import sys
import unittest

SOURCE_TREES = ("scripts/lib",)
ROOT = Path(__file__).resolve().parents[3]


@unittest.skipUnless(os.name == "nt", "Windows Git Bash behavior")
class PortableShellTests(unittest.TestCase):
    def test_python_output_preserves_embedded_carriage_return(self) -> None:
        git = shutil.which("git")
        self.assertIsNotNone(git, "Git for Windows is required")
        bash = Path(git).resolve().parent.parent / "bin" / "bash.exe"
        self.assertTrue(bash.is_file(), "Git Bash is required")
        env = dict(os.environ)
        env["PATH"] = str(Path(sys.executable).parent) + os.pathsep + env["PATH"]
        result = subprocess.run(
            [
                str(bash),
                "-c",
                'source "$1"; python3 -c "$2"',
                "portable-shell-test",
                (ROOT / "scripts/lib/portable-shell.sh").as_posix(),
                "print(str().join(map(chr,[98,101,102,111,114,101,13,97,102,116,101,114])))",
            ],
            env=env,
            capture_output=True,
            check=False,
        )
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual(b"before\rafter\n", result.stdout)


if __name__ == "__main__":
    unittest.main()
