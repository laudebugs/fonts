# Bootstrap this scaffold

- **Status:** Done
- **Date:** 2026-11-26
- **Baseline:** initial commit
- **Asked for by:** owner
- **Builds on:** [research/scaffold-origins](../research/scaffold-origins/README.md)
- **Todos:** none (this plan predates the board)

## 1. Goal

A repository to clone or use as a GitHub template when starting any project, carrying the agent-workflow practices from three prior projects so the first session in a new repo already works the way the last one ended.

## 2. What the system does today

Nothing yet: empty directory.

## 3. What others do

Lamina PDF, Drumrolls, and Build an Agent. See the [origins research](../research/scaffold-origins/README.md).

## 4. Decisions

- **D1.** `AGENTS.md` is the real file; `CLAUDE.md` is a symlink to it (tool-neutral name wins; Build an Agent does this, Lamina and Drumrolls do the reverse).
- **D2.** Todos and plans use **one** lifecycle vocabulary (`ready/ongoing/done`). Drumrolls used `completed` for plans and `done` for todos; that split was a wart.
- **D3.** Plans are flat files with a status line. Todos are folders-as-state. (Lamina and Build an Agent.)
- **D4.** The todo board is derived by `make todos`, never committed (Lamina): committed boards conflict across open PRs.
- **D5.** `AGENTS.md` stays short and routes to `docs/agents/` (Lamina). Build an Agent's 42 KB `AGENTS.md` is the cautionary example.
- **D6.** Stack-agnostic: `Makefile` entry point with stubbed `check-code`, `test`, `fmt`; docs checks are zero-dependency Node scripts.
- **D7.** Bare-repo + worktrees is the documented working layout, with helper scripts; a plain clone also works.
- **D8.** MIT licence for the scaffold; projects swap it.

## 5. Order of work

Everything in one pass: root config, `AGENTS.md`, skills, docs system with templates and guidelines, scripts, CI skeleton, GitHub repo marked as a template.

## 6. Risks and open questions

- Skills the rules reference (`/code-review`, `/writing`, `/writing-review`) are not vendored; they live in the owner's Claude config.
- Stack-specific tooling (lint ratchets, dependency-cruiser, release trains) is documented as guidance but not pre-wired. See [maintainability.md](../guidelines/maintainability.md) and the [wishlist todos](../todos/ready/README.md).
