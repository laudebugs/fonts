#!/usr/bin/env bash
# Create a task worktree next to the repo, branched from main.
#   scripts/worktree-new.sh feat/b2a-login-form
# Folder name = branch name with "/" replaced by "-". Works in a bare-repo layout
# (run from <name>.git/main) and in a normal clone.
set -euo pipefail
branch="${1:?usage: worktree-new.sh <type>/<short-description>}"
case "$branch" in
  feat/*|fix/*|docs/*|refactor/*|test/*|perf/*|build/*|ci/*|chore/*|spike/*|todo/*) ;;
  *) echo "branch must start with a Conventional Commit type, e.g. feat/ fix/ docs/ chore/" >&2; exit 1 ;;
esac
top="$(git rev-parse --show-toplevel)"
git -C "$top" fetch origin main --quiet 2>/dev/null || true
git -C "$top" pull --ff-only origin main --quiet 2>/dev/null || true
dest="$(dirname "$top")/${branch//\//-}"
git -C "$top" worktree add -b "$branch" "$dest" main
echo "worktree ready: $dest"
echo "next: cd \"$dest\" && <install deps>"
