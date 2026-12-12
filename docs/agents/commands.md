# Commands

`make help` is the source of truth. CI runs the same targets, so green locally means green in CI.

| Command | What it runs |
|---|---|
| `make check` | `check-docs` + `check-code` |
| `make check-docs` | `scripts/check-todos.mjs` (board consistency, and no plan links into a todo state folder), `scripts/check-doc-indexes.mjs` (every doc is indexed), `scripts/check-fact-log.mjs` (fact-check logs), and a search for merge-conflict markers in tracked text files |
| `make check-code` | **Stub.** Your stack's typecheck, lint, duplication (`.jscpd.json` is ready: `npx jscpd .`), dead-code checks |
| `make test` | Scaffold script tests and skill tests (`scripts/test/`, `.agents/skills/*/tests/`). `RUN_TODO_TESTS=false` leaves out the todo tooling's tests (the kanban skill and `todo-plans`), and `RUN_TOOLING_TESTS=false` the rest; CI sets each when a PR leaves that tooling alone. **Stub** for your own tests |
| `make todos` | Prints the derived todo board; `make todos PLAN=bootstrap` prints only that plan's todos, with their files |
| `make doctor` | Verifies required tools are installed |
| `make ci` | `check` + `test`: the whole fast lane |

## Pin tool versions in one place

Pin runtimes and package managers in a file CI also reads (`.nvmrc`, `rust-toolchain.toml`, `packageManager` in `package.json`), and have `make doctor` verify them.
