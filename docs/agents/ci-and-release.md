# CI and release

## Principles

- CI calls the same `make` targets developers run.
- **One aggregate gate job** (`gate`) is the only required status check in branch protection. Individual jobs can then change without editing the protection rule.
- Permissions default to `contents: read`; a job asks for more only when it needs it.
- Concurrency cancels superseded runs on a PR. Deploys are serialized and never cancelled.
- Every job has `timeout-minutes`.
- No retries in PR lanes: report flaky tests, do not hide them.
- Hangs are caught by the test runner's timeout, not by wall-clock assertions.
- How to write tests that keep CI fast: [testing standards](../standards/testing.md).

## Run only what a change can affect

Every PR pays for CI time, so each job runs only when its result could change. **(Current)** marks what `.github/workflows/ci.yml` does today; **(Target)** marks what your stack wires.

- **The `changes` job classifies the diff.** Docs-only PRs skip the `code` job. Add one output per expensive suite, listing the paths that can affect it. **(Current)**
- **Draft PRs run the quick lane only:** `changes`, `docs` and `gate`. The `code` job runs when the PR is marked ready (`gh pr ready <PR#>`), and on each push after that. Mark a PR ready before you wait on its checks. **(Current)**
- **CI also runs on every push to `main`.** A merge can break `main` even when both PRs passed alone, and the push run catches it. Push runs are grouped by run, so one never cancels another. **(Current)**
- **Tooling tests run only when the tooling changes.** The `tooling` output turns on the tests of `scripts/` and `.agents/skills/` when a PR changes those folders or the `Makefile`, and always on `main`. Locally, `make test` runs them all. See rule 10 in the [testing standards](../standards/testing.md). **(Current)**
- **Performance budgets run only when what they measure changes.** Give a page-speed or bundle-size check its own output, listing the source, data and lockfile paths it depends on. **(Target)**
- **Measure every cache.** Keep a dependency cache only if a warm run beats a cold install. A cache that restores slower than it saves costs time on every run. **(Target)**
- **Print each phase's duration** at the end of the job, so slow phases show without a profiler. Report durations; never assert them. **(Target)**

## Merge only when every check is done on the latest head

A green `gate` from an earlier run, or from a draft, proves nothing about the commit you merge. Before `gh pr merge`, check four things:

1. The PR is ready, not a draft.
2. The branch contains the latest `origin/main`: `git merge-base --is-ancestor origin/main HEAD`. If it does not, bring `main` in and wait for the new checks.
3. The head commit has a non-empty check list, and every check finished as success or skipped. A run that has not started reports no checks, so wait until one exists.
4. For a PR that changes code, the `code` job **succeeded** on that exact head. Skipped is not enough.

Chain the guard to the merge with `&&`, never `;`. With `;`, a failed or empty check list still merges. A PR that changes code adds the last clause, so a skipped `code` job blocks the merge:

```sh
# Every PR: a non-empty check list, all finished as success or skipped.
ALL_DONE='length > 0 and all(.state == "SUCCESS" or .state == "SKIPPED")'
# A PR that changes code: the code job also succeeded on this head.
CODE_RAN='any(.name == "code" and .state == "SUCCESS")'

gh pr checks <PR#> --json name,state -q "$ALL_DONE and $CODE_RAN" \
  | grep -qx true && gh pr merge <PR#> --squash --delete-branch --body-file summary.md
```

For a docs-only PR, drop `and $CODE_RAN`, because its `code` job is skipped by design.

The same holds before a push: `make check && git push`, never `make check; git push`.

## Never skip CI from a commit message

Never put `[skip ci]` or `[ci skip]` in a commit message, claim commits included. A squash merge can copy branch commit text into `main`'s commit, and that commit then skips `main`'s own CI run. GitHub matches the marker anywhere in the message, even in a sentence about it: when a commit or PR body discusses it, write "the skip-CI marker" instead. Always merge with an explicit `--body` or `--body-file` (see [git workflow](../guidelines/git-workflow.md)).

## Catch what the checks cannot see

- **Merge-conflict markers.** `make check-docs` fails when a tracked text file holds a line that starts with seven `<` or seven `>` and a space. Run `make check` after every merge, before you push. **(Current)**
- **Two branches that raise the same baseline line.** If each adds one test and moves the line from 10 to 11, git sees identical edits and merges them cleanly at 11, though the suite now has 12. After you merge `main` in, run the count check again (rule 12 in the [testing standards](../standards/testing.md)). **(Target)**
- **A test port shared by worktrees.** Browser and speed tests that bind a fixed port kill each other's servers when two worktrees test at once. Read the port from an environment variable. Locally, derive the default from the worktree path, and keep a fixed port for CI. **(Target)**

## Supply chain (turn these on when the project has dependencies)

- Pin actions: `gh actions-lock` records each tag's commit in `.github/workflows/actions.lock`; a CI job verifies it. Every action version a workflow uses must be in the lock file, or the workflow fails to start, with no jobs and no clear error.
- Dependabot weekly with a cooldown, and the same minimum release age in your package manager.
- Every audit or licence ignore carries a reason and a review date.
- Workflows that handle untrusted PR code use `pull_request_target` only to read, never to run PR code; pass PR fields through `env:`, never `${{ }}` inside `run:`.
- Build with no secrets; deploy from `main` with the secrets.

## Releases

<!-- FILL IN when the project ships. Suggested: Changesets (or equivalent) with a changeset required for user-visible changes; publish via OIDC trusted publishing, not long-lived tokens; serialize releases: after a version PR merges, merge nothing else until the release run completes. -->
