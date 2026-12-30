#!/usr/bin/env bash
# SOURCE_TREES: scripts tests
# validate-security.sh
# Local static analysis for Vault Related Notes.
# Gitleaks owns secret scanning, at commit and in the hosted security workflow.
# Fails on enforced security findings. Optional tool skips are reported as warnings/N/A.

set -uo pipefail

SKIP_JS_LINT=false
case "${1-}" in
  "") [[ "$#" -eq 0 ]] || { echo "usage: validate-security.sh [--skip-js-lint]" >&2; exit 2; } ;;
  --skip-js-lint) [[ "$#" -eq 1 ]] || { echo "usage: validate-security.sh [--skip-js-lint]" >&2; exit 2; }; SKIP_JS_LINT=true ;;
  *) echo "usage: validate-security.sh [--skip-js-lint]" >&2; exit 2 ;;
esac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null || (cd "$SCRIPT_DIR/../.." && pwd))"
# shellcheck source=../lib/stack-discovery.sh
source "$REPO_ROOT/scripts/lib/stack-discovery.sh"
FAILURES=0
BANDIT_RESULTS="$(mktemp)"
JS_LINT_RESULTS="$(mktemp)"
trap 'rm -f "$BANDIT_RESULTS" "$JS_LINT_RESULTS"' EXIT

relpath() {
  local path="$1"
  printf '%s\n' "${path#"$REPO_ROOT"/}"
}

echo -e "\n=== Security Validation ==="

# 1. Secret Scanner Config Guardrail
echo "[ Check 1 ] Secret scanner config..."
GITLEAKS_CONFIG="$REPO_ROOT/.gitleaks.toml"
if [[ -f "$GITLEAKS_CONFIG" ]]; then
  # Only the allowlists: a detection rule names passwords on purpose.
  if ! allowlists="$(python3 -c '
import json, sys, tomllib
with open(sys.argv[1], "rb") as source:
    policy = tomllib.load(source)
rules = policy.get("rules", [])
print(json.dumps([[owner.get("allowlist"), owner.get("allowlists")] for owner in [policy, *rules]]))
' "$GITLEAKS_CONFIG")"; then
    echo "  ❌ FAIL: .gitleaks.toml could not be read."
    FAILURES=$((FAILURES + 1))
  elif grep -qE "docs/99|POSTGRES_PASSWORD=|PASSWORD.*A-Za-z0-9" <<< "$allowlists"; then
    echo "  ❌ FAIL: .gitleaks.toml contains a broad template-path or sensitive-assignment allowlist."
    FAILURES=$((FAILURES + 1))
  else
    echo "  ✅ Gitleaks allowlist scope: OK"
  fi
else
  echo "  ⚠️ .gitleaks.toml missing; GitHub Gitleaks action will use defaults."
fi

# 2. SAST (Python/Bandit)
echo "[ Check 2 ] SAST: Python (Bandit)..."
PYTHON_SAST_ROOTS=()
while IFS= read -r manifest; do
  [[ -n "$manifest" ]] || continue
  manifest_dir="$(dirname "$manifest")"
  if find "$manifest_dir" \
    -path "$manifest_dir/.venv" -prune -o \
    -path "$manifest_dir/venv" -prune -o \
    -type f -name "*.py" -print -quit | grep -q .; then
    PYTHON_SAST_ROOTS+=("$manifest_dir")
  fi
done < <(
  {
    stack_discovery_find_repo_files_named "$REPO_ROOT" "pyproject.toml"
    stack_discovery_find_repo_files_named "$REPO_ROOT" "requirements.txt"
  } | sort -u
)

# The template's own Python declares no manifest: it is repository tooling
# under `scripts/`, not an application stack. Selecting roots by manifest alone
# therefore skipped this check on the very tree that carries the Python, and it
# reported that as "not required". A derived project keeps using its manifests.
if [ "${#PYTHON_SAST_ROOTS[@]}" -eq 0 ] && [ -d "$REPO_ROOT/scripts" ]; then
  if find "$REPO_ROOT/scripts" -type f -name '*.py' -print -quit | grep -q .; then
    PYTHON_SAST_ROOTS+=("$REPO_ROOT/scripts")
  fi
fi

BANDIT_CONFIG_ARGS=()
if [ -f "$REPO_ROOT/bandit.yaml" ]; then
  # One policy for both entry points; the pre-push hook reads the same file.
  BANDIT_CONFIG_ARGS=(-c "$REPO_ROOT/bandit.yaml")
fi

if [ "${#PYTHON_SAST_ROOTS[@]}" -eq 0 ]; then
  echo "  ✅ Python SAST: not required; no Python source found."
elif ! command -v bandit >/dev/null 2>&1; then
  if [ "${CI:-false}" = "true" ]; then
    echo "  ❌ FAIL: Bandit is required in CI when active Python source exists."
    FAILURES=$((FAILURES + 1))
  else
    echo "  ⚠️ WARNING: Bandit not installed, skipping local Python SAST."
  fi
else
  for python_root in "${PYTHON_SAST_ROOTS[@]}"; do
    if ! bandit "${BANDIT_CONFIG_ARGS[@]}" -r "$python_root" -ll -ii \
      > "$BANDIT_RESULTS" 2>&1; then
      echo "  ❌ FAIL: Bandit found security issues in '$(relpath "$python_root")/'."
      sed -n '1,120p' "$BANDIT_RESULTS"
      FAILURES=$((FAILURES + 1))
    else
      echo "  ✅ Bandit: OK for $(relpath "$python_root")"
    fi
  done
fi

# 3. SAST (JavaScript)
echo "[ Check 3 ] SAST: JavaScript..."
if [[ "$SKIP_JS_LINT" == true ]]; then
  echo "  JS SAST delegated to this candidate's application verifier."
else
JS_SAST_COUNT=0
JS_SAST_APPLICABILITY_ERRORS=0
while IFS= read -r package_json; do
  [[ -n "$package_json" ]] || continue
  package_dir="$(dirname "$package_json")"
  package_rel="$(relpath "$package_dir")"
  if ! needs_lint="$(stack_discovery_package_script_presence "$package_json" lint)"; then
    echo "  ❌ FAIL: Cannot determine lint applicability for $(relpath "$package_json")."
    FAILURES=$((FAILURES + 1))
    JS_SAST_APPLICABILITY_ERRORS=$((JS_SAST_APPLICABILITY_ERRORS + 1))
    continue
  fi
  if [[ "$needs_lint" != true ]]; then
    echo "  ✅ JS SAST: no lint script declared in $(relpath "$package_json")."
    continue
  fi
  JS_SAST_COUNT=$((JS_SAST_COUNT + 1))

  if [[ ! -f "$package_dir/package-lock.json" ]]; then
    echo "  ❌ FAIL: $package_rel declares lint but has no package-lock.json."
    FAILURES=$((FAILURES + 1))
    continue
  fi
  if ! command -v npm >/dev/null 2>&1; then
    echo "  ❌ FAIL: npm is required to lint $package_rel."
    FAILURES=$((FAILURES + 1))
    continue
  fi
  if [[ ! -d "$package_dir/node_modules" ]]; then
    if [ "${CI:-false}" = "true" ]; then
      echo "  ❌ FAIL: $package_rel dependencies are missing; install dependencies before JS SAST."
      FAILURES=$((FAILURES + 1))
    else
      echo "  ⚠️ WARNING: $package_rel/node_modules missing, skipping local JS SAST."
    fi
    continue
  fi

  if ! (cd "$package_dir" && npm run lint) > "$JS_LINT_RESULTS" 2>&1; then
    echo "  ❌ FAIL: JavaScript lint found issues in '$package_rel/'."
    sed -n '1,120p' "$JS_LINT_RESULTS"
    FAILURES=$((FAILURES + 1))
  else
    echo "  ✅ JavaScript lint: OK for $package_rel"
  fi
done < <(stack_discovery_find_package_manifests "$REPO_ROOT")

if [ "$JS_SAST_APPLICABILITY_ERRORS" -gt 0 ]; then
  echo "  ❌ JS SAST applicability failed for $JS_SAST_APPLICABILITY_ERRORS package(s)."
elif [ "$JS_SAST_COUNT" -eq 0 ]; then
  echo "  ✅ JS SAST: not required; no active JavaScript lint scripts."
else
  echo "  ✅ JS SAST inspected $JS_SAST_COUNT active JavaScript package(s)."
fi
fi

# Final Result
if [ "$FAILURES" -gt 0 ]; then
  echo -e "\n❌ Security validation FAILED with $FAILURES failure(s)."
  exit 1
else
  echo -e "\n✅ Security validation PASSED for enforced local checks."
  exit 0
fi
