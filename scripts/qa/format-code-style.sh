#!/usr/bin/env bash
# SOURCE_TREES: scripts tests
# Run mutating repository format/fix hooks outside read-only validation.

set -euo pipefail

echo "=== Code Style Formatting ==="

if ! command -v pre-commit >/dev/null 2>&1; then
  echo "⚠️ pre-commit not installed; no repository format hooks were run."
  echo "   Install optional local tooling first if this task requires auto-formatting."
  exit 0
fi

# The mutating hooks in `.pre-commit-config.yaml`. Nothing there declares which
# hooks mutate, so this list is kept by hand and bound to the configuration by
# `test_formatter_scope.py`, which reports a name the enforcement point no
# longer declares. It cannot report a mutating hook that was never added here;
# adding a formatter means adding it to this list.
STYLE_HOOKS=(
  end-of-file-fixer
  mixed-line-ending
  trailing-whitespace
  ruff-format
)

STATUS=0
for hook in "${STYLE_HOOKS[@]}"; do
  if ! pre-commit run "$hook" --hook-stage manual --all-files --show-diff-on-failure; then
    STATUS=1
  fi
done

# Oxfmt is an npm dependency, not a pre-commit hook; `npm run lint` checks it.
if [[ -f node_modules/oxfmt/bin/oxfmt ]]; then
  npm run format || STATUS=1
else
  echo '⚠️ oxfmt not installed; install the npm dependencies to format TypeScript, JavaScript, CSS and JSON.'
fi

if [[ "$STATUS" -ne 0 ]]; then
  echo "❌ Code style formatting reported failures; review the hook results and rerun."
  exit "$STATUS"
fi

echo "✅ Code style formatting completed."
echo "Review formatter changes, then stage the intended files again before commit."
