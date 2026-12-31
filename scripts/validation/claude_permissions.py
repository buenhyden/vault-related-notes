"""Claude project permission baselines that runtime_contracts.py enforces exactly.

In this main-only derived repository, the allow set follows the R9 allow-list
narrowing recorded in REQ-0001: template-only `versioned-release.py` is removed,
release publication commands (`git tag`, `gh release`) require explicit approval
(`ask`), and the deny set blocks forced merges and direct pushes to `main`.
"""

from __future__ import annotations


# Secret rules follow the gitignored secret paths, so the tracked
# `.env.example` stays readable; an allow rule cannot carve out of a deny.
CLAUDE_DENY_BASELINE = (
    "Bash(rm -rf:*)",
    "Bash(curl -X DELETE:*)",
    "Bash(rtk rm -rf:*)",
    "Bash(rtk curl -X DELETE:*)",
    "Bash(rm -fr:*)",
    "Bash(rtk rm -fr:*)",
    "Read(.env)",
    "Read(.env.local)",
    "Read(.env.production)",
    "Read(secrets/**)",
    "Read(**/*.pem)",
    "Read(**/*.key)",
    "Read(~/.ssh/**)",
    "Read(~/.aws/**)",
    "Read(~/.config/gh/hosts.yml)",
    "Read(~/.codex/auth.json)",
    "Edit(.env)",
    "Edit(.env.local)",
    "Edit(.env.production)",
    "Edit(secrets/**)",
)


def _bash(*commands: str, suffix: str = ":*") -> tuple[str, ...]:  # + rtk form
    return tuple(f"Bash({p}{c}{suffix})" for c in commands for p in ("", "rtk "))


# Derived-project Git delivery allow-list (REQ-0001 R9 narrowing):
# template release scripts are removed; `git tag` and `gh release` moved to ask.
CLAUDE_ALLOW_BASELINE = _bash(
    *("git commit", "git push", "gh pr create", "gh pr view", "gh pr checks"),
    *("gh pr list", "gh pr status", "gh pr diff", "gh pr review", "gh pr merge"),
    *("gh workflow", "gh run"),
)
# Destructive local/repo actions plus release publication (`git tag`, `gh release`).
CLAUDE_ASK_BASELINE = _bash(
    "git remote",
    "git reset --hard",
    "git clean",
    "gh repo edit",
    "git tag",
    "gh release",
)
# Protected exclusions for this main-only derived repository. Text rules match a
# prefix or a wildcard pattern only, so the PreToolUse guard and native pre-push
# hook carry the enforcement.
CLAUDE_DELIVERY_DENY = _bash("gh pr merge --admin") + _bash(
    "gh pr merge * --admin*",
    *(
        f"git push {form}{branch}{tail}"
        for branch in ("main",)
        for form in ("*:", "*:refs/heads/")
        for tail in ("", " *")
    ),
    "git push * refs/heads/main*",
    suffix="",
)
# Claude's PowerShell tool has rules of its own in the same shape.
CLAUDE_DELIVERY_DENY += tuple(
    rule.replace("Bash(", "PowerShell(", 1) for rule in CLAUDE_DELIVERY_DENY
)
