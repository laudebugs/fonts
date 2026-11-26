# Docs

Everything the project knows, written down. Agents and humans read the same files.

| Folder | What it holds | Lifecycle |
|---|---|---|
| [agents/](agents/) | Detail behind `AGENTS.md`, one file per topic, loaded per area | Updated in the same PR as the change it describes |
| [decisions/](decisions/) | ADRs: one hard-to-reverse decision each | `NNNN-title.md`; never rewritten, only superseded |
| [plans/](plans/) | Roadmaps and feature designs: the what and why | Status line: Draft, In progress, Done, Abandoned |
| [todos/](todos/) | The work board: one todo is one PR | Folder is the state: `ready/`, `ongoing/`, `done/` |
| [bugs/](bugs/) | One folder per diagnosed bug: detail and resolution | Created on diagnosis; indexed in a table |
| [research/](research/) | Evidence behind plans: reports, fact-checks, raw notes | One folder per topic |
| [guidelines/](guidelines/) | How we work: MUST/SHOULD rules | Changed in their own PR |
| [standards/](standards/) | What good output looks like here: coding, writing, and so on | Tagged (Current) or (Target) |
| [guides/](guides/) | Runbooks, setup, how-tos | Written when someone would otherwise ask |
| [reference/](reference/) | External specs, vendored docs, reading lists | Cite version and date |

## Conventions

- File names are `kebab-case.md`. An ordered series uses a numeric prefix.
- **Every folder has a `README.md` index.** Add your file to it when you create one. `make check-docs` fails otherwise.
- Cite primary sources. Mark opinions and recommendations as such. Write "as of <month year>" for versions, counts, and status.
- Reference todos and plans by **ID plus link**, never by bare section number: files move between folders.
- Plans and todos link to each other. A plan never holds task specs; a todo never holds design.
- Prose is drafted with the `/writing` skill and reviewed with `/writing-review`. See [guidelines/docs-writing.md](guidelines/docs-writing.md).

## The flow

```
research/  ->  plans/  ->  todos/  ->  PR  ->  done/
   evidence      design      one PR each      (+ decisions/ for hard-to-reverse choices,
                                               + bugs/ for diagnosed failures)
```
