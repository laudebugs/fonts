#!/usr/bin/env bash
# Clone a repo in the bare + worktrees layout:  <name>.git/{main, feat-x, ...}
#   scripts/setup-bare-clone.sh git@github.com:you/project.git [parent-dir]
set -euo pipefail
url="${1:?usage: setup-bare-clone.sh <url> [parent-dir]}"
parent="${2:-.}"
name="$(basename "$url" .git)"
git clone --bare "$url" "$parent/$name.git"
cd "$parent/$name.git"
git config remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'   # bare clones lack this
git fetch origin --quiet
git worktree add main main
echo "ready: $PWD/main  (read-only: never commit here; use scripts/worktree-new.sh)"
