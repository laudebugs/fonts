---
name: session-name
description: Use when starting, finishing, or changing the PRs of a work session, to name the session after the todos and pull requests it owns.
---

# Naming a session

Several agent sessions run in parallel. Name each one so the owner can tell at a glance which work item and PR it holds.

## Format

```
<Name> - [<todoId>:#<PR>, <todoId>:#<PR>]
```

Example: `Yanny - [D2d:#421, E1c:#440]`. A PR with no todo is just `#449`.

- `<Name>` is a short, friendly, stable name for the session. Keep it for the session's whole life.
- Add an entry when you open a PR. Drop it when the PR merges or the work moves to someone else.

## You cannot rename yourself

An agent cannot rename its own session. Whenever the name changes, ask the owner to run `/rename <new name>`, in the same message that reports the change. State the full new name so they can paste it.
