#!/usr/bin/env bash
# Remove a merged task worktree and its branch.
#   scripts/worktree-clean.sh feat/b2a-login-form
set -euo pipefail
branch="${1:?usage: worktree-clean.sh <type>/<short-description>}"
state="$(gh pr view "$branch" --json state -q .state 2>/dev/null || echo UNKNOWN)"
if [ "$state" != "MERGED" ]; then echo "PR for $branch is $state, not MERGED. Refusing." >&2; exit 1; fi
top="$(git rev-parse --show-toplevel)"
dest="$(dirname "$top")/${branch//\//-}"
git -C "$top" worktree remove "$dest"
git -C "$top" branch -D "$branch"          # squash merges need -D
git -C "$top" push origin --delete "$branch" 2>/dev/null || true
git -C "$top" worktree prune
git -C "$top" pull --ff-only origin main
git -C "$top" worktree list
