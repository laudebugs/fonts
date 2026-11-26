---
name: session-name
description: Use when starting, finishing, or changing the PRs of a work session, to name the session after its account, project, and the todos and pull requests it owns.
---

# Naming a session

Several agent sessions run in parallel, often across accounts and projects. Name each one so the owner can tell at a glance whose project it is, which work item it holds, and which PRs it owns.

## Format

```
<account-slug>:<project-slug>:<session-name> - [<todoId>:#<PR>, <todoId>:#<PR>]
```

Example: `laudebugs:scaffold:Yanny - [B2a:#12, B3:#15]`. A PR with no todo is `#449` alone. A session with no PRs yet has no bracket: `laudebugs:scaffold:Yanny`.

- `<account-slug>` is the account that owns the repo, lowercase kebab-case. Take it from the `origin` remote (`owner` in `owner/repo`).
- `<project-slug>` is the repo name, lowercase kebab-case, without a `.git` suffix. Take it from the same remote.
- `<session-name>` is a short, friendly, stable name for the session. Keep it for the session's whole life.
- Add a bracket entry when you open a PR. Drop it when the PR merges or the work moves to someone else.
- The slugs never change mid-session; only the bracket does.

## You cannot rename yourself

An agent cannot rename its own session. Whenever the name changes, ask the owner to run `/rename <new name>`, in the same message that reports the change. State the full new name so they can paste it.
