# Contributing

- **One branch and one PR per piece of work**, in its own git worktree. See [docs/guidelines/git-workflow.md](docs/guidelines/git-workflow.md).
- Run `make check` before you push. CI runs the same.
- Pick work from [docs/todos/ready/](docs/todos/ready/); no todo, no PR unless it is a bot PR, CI maintenance, a typo, or a recorded bug fix.
- Pin dependencies exactly and choose releases at least a week old.
- Never commit secrets or `.env` files.

The full rules live in [AGENTS.md](AGENTS.md).
