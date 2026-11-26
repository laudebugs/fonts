# What three projects taught this scaffold

- **Status:** Done · **Date:** 2026-11-26 · **Evidence as of:** November 2026
- **Method:** one read-only agent per project read the agent instructions, docs trees, skills, CI, and tooling configs in each project's `main` worktree. Nothing was run. Each reading was partial where noted; claims about what a project does come from its files, not from its history.
- **Projects:** Lamina PDF (Rust/TypeScript, 32 ADRs), Drumrolls (Cloudflare Workers, 87 plans), Build an Agent (TypeScript monorepo, 56 ADRs, newest).

## What all three share

- Bare repo plus one worktree per task. Only Lamina documents it.
- `AGENTS.md` and `CLAUDE.md` as one file via a symlink.
- `docs/` split into plans, todos, and (two of three) research and decisions.
- Todos as folders-as-state: `ready/`, `ongoing/`, `done/`. One todo, one branch, one PR.
- Conventional Commits, squash merge, PR-only.
- Gates that run the same commands locally and in CI.
- Duplication, dead-code, and size checks, with baselines for existing debt.

## What each contributed

| Practice | From | In the scaffold |
|---|---|---|
| Short `AGENTS.md` routing to `docs/agents/*`; update the detail doc in the same PR | Lamina | `AGENTS.md`, `docs/agents/` |
| PR is the claim on a todo; `[skip ci]` claim commit; board derived and never committed | Lamina | `docs/todos/README.md`, `make todos` |
| Todo graph check (cycles, unknown deps, status matches folder) | Lamina | `scripts/check-todos.mjs` |
| `session-name` skill (Lamina's `<Name> - [<todo>:#<PR>]`, extended 2026-11-26 with `<AccountName>::<ProjectName>::` prefixes) | Lamina | `.agents/skills/session-name` |
| Git workflow: no stash, `--body` on squash merge, cleanup recipe | Lamina | `docs/guidelines/git-workflow.md`, `scripts/worktree-*.sh` |
| Bug folder with detail/resolution; triage order; five-question report-back | Lamina | `docs/bugs/`, `bug-triage.md` |
| Baselines that only shrink, checked against merge base | Lamina | `maintainability.md` |
| Aggregate gate job; docs-only PRs skip suites | Lamina | `.github/workflows/ci.yml` |
| Plans vs todos as separate trees; plan folders track progress; baseline SHA in plans | Drumrolls | `docs/plans/TEMPLATE.md` |
| Concrete low-level todos: target files, contracts, edge-case table, literal verification block, dated Implementation Record on completion | Drumrolls (todos; the record also appears in one plan) | `docs/todos/TEMPLATE.md` |
| Standards docs with Current/Target tags and a measurable budget | Drumrolls | `docs/standards/TEMPLATE.md` |
| Link to todos and plans by path, name them by ID, because files move between folders | Lamina and Drumrolls (the rule is stated in Lamina; Drumrolls' own docs still use section numbers) | `docs/README.md` |
| Example secrets file kept in sync with code (`.dev.vars.example` there, `.env.example` here) | Drumrolls | `.env.example` |
| Rules carry date, owner, and incident; headings state the rule | Build an Agent | `docs/guidelines/docs-writing.md` |
| Two review rounds with a >6-findings trigger; findings in commit messages | Build an Agent (and Lamina) | `AGENTS.md`, `git-workflow.md` |
| Five-step document pipeline; fact-check log with `<todo>-<n>` row IDs | Build an Agent | `docs/research/README.md` |
| Known-gaps table in guidelines | Build an Agent | `docs/guidelines/README.md` |
| ADR format; never rewrite, only supersede | Build an Agent (and Lamina) | `docs/decisions/` |
| Skills in `.agents/skills`, symlinked from `.claude/skills`; vendoring rules | Build an Agent | `.agents/skills/README.md` |
| Supply-chain hardening: `actions.lock`, cooldowns, fail-closed auto-merge guard, build without secrets | Build an Agent and Lamina | `docs/agents/ci-and-release.md` (guidance) |
| Allowlisted env when running third-party code; offline tests | Build an Agent | `maintainability.md` |

## Decisions where the projects disagreed

| Question | Lamina | Drumrolls | Build an Agent | Chosen |
|---|---|---|---|---|
| Real file | `CLAUDE.md` | `CLAUDE.md` | `AGENTS.md` | `AGENTS.md` (tool-neutral) |
| Plan lifecycle | status line | `ready/ongoing/completed` folders | status line | status line; todos use folders |
| Done folder name | `done` | plans `completed`, todos `done` | `done` | `done` everywhere |
| `AGENTS.md` size | ~100 lines | ~27 KB | ~42 KB | ~100 lines; the 42 KB file duplicates its READMEs |
| Board committed? | never | n/a | n/a | never |

## Skills considered

- **Shipped:** `session-name` (Lamina), plus the skills README with vendoring rules (Build an Agent).
- **Rejected as domain-specific:** `lamina-story` (social posts from project history; the pattern of a verifier subagent that treats the story as untrusted data is worth reusing), `rust-best-practices`, and Build an Agent's SDK skills (`claude-agent-sdk`, `langchain`, `pi`, `anatomy`, and others).
- **Referenced, not vendored:** `/code-review`, `/writing`, `/writing-review` live in the owner's Claude configuration.
- Drumrolls has no skills.

## Deliberately not generalized

Domain content (PDF, Instagram, agent SDKs); `.nvmrc`, `.npmrc`, and lint configs (they depend on the stack; `.jscpd.json` ships because duplication checks are stack-neutral); Rust, Cloudflare, and pnpm-monorepo tooling choices; release trains and package publishing; the book/site tooling; model-by-work routing and Opus/Sonnet names (dates quickly); owner-specific paths.

## What was not verified

Lamina's `docs/agents/ci-and-release.md`, six of its workflows, Drumrolls' 87 plan bodies and two of four standards docs, and Build an Agent's plan bodies and workflow files were not read in full. Drumrolls has no skills or hooks; Lamina and Build an Agent have no `.claude/settings`. Those practices are conventions in prose, not enforced.
