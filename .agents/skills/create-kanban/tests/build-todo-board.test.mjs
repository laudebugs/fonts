// Run: node --test .agents/skills/create-kanban/tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SKILL = fileURLToPath(new URL("..", import.meta.url));
const INJECTED = "<img src=x onerror=alert(1)>";

// The scripts find the project from their own folder, so each test installs them into a throwaway git project
// the way SKILL.md step 4 does, with the sample todos from step 6.
function makeProject(config = {}) {
  const root = mkdtempSync(join(tmpdir(), "kanban-"));
  cpSync(join(SKILL, "scripts"), join(root, "scripts"), { recursive: true, filter: (p) => !p.includes("/tests") });
  const todosDir = join(root, "docs", "todos");
  for (const state of ["ready", "ongoing", "done"]) {
    mkdirSync(join(todosDir, state), { recursive: true });
    for (const f of readdirSync(join(SKILL, "templates", "sample-todos", state))) {
      cpSync(join(SKILL, "templates", "sample-todos", state, f), join(todosDir, state, f));
    }
  }
  cpSync(join(SKILL, "templates", "README.todos.md"), join(todosDir, "README.md"));
  const base = JSON.parse(readFileSync(join(SKILL, "templates", "board.config.json"), "utf8"));
  writeFileSync(join(todosDir, "board.config.json"), JSON.stringify({ ...base, ...config }, null, 2));
  writeFileSync(join(root, "AGENTS.md"), "# Agents\n");
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
  git("init", "-q", "-b", "main");
  git("add", ".");
  git("-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "-m", "setup");
  return root;
}
const board = (root, ...args) => spawnSync("node", [join(root, "scripts", "build-todo-board.mjs"), ...args], { cwd: root, encoding: "utf8" });

test("labels from board.config.json reach the page escaped", () => {
  const root = makeProject({ ownerLabel: INJECTED, tracks: [{ prefix: "T", label: INJECTED }, { prefix: "D", label: "Design" }] });
  const r = board(root);
  assert.equal(r.status, 0, r.stderr);
  const html = readFileSync(join(root, "docs", "todos", "board.html"), "utf8");
  assert.ok(!html.includes(INJECTED), "a raw <img> tag from the config is in the page");
});

test("labels reach the page's script escaped too", () => {
  const source = readFileSync(join(SKILL, "scripts", "build-todo-board.mjs"), "utf8");
  assert.ok(!/"need " \+ DATA\.ownerLabel/.test(source), "the client puts ownerLabel into innerHTML unescaped");
});

test("--out refuses a file that is not .html", () => {
  const root = makeProject();
  const r = board(root, "--out", "AGENTS.md");
  assert.equal(r.status, 2);
  assert.equal(readFileSync(join(root, "AGENTS.md"), "utf8"), "# Agents\n");
});

test("--out creates a missing folder", () => {
  const root = makeProject();
  const r = board(root, "--out", "site/board/index.html");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(root, "site", "board", "index.html")));
});

test("the board has a column filter with one toggle per column", () => {
  const root = makeProject();
  assert.equal(board(root).status, 0);
  const html = readFileSync(join(root, "docs", "todos", "board.html"), "utf8");
  for (const column of ["doing", "owner", "ready", "waiting", "done"]) {
    assert.ok(html.includes(`class="pill" data-col="${column}"`), `no toggle for the ${column} column`);
    assert.ok(new RegExp(`<details class="col ${column}"[^>]* data-col="${column}"`).test(html), `the ${column} column has no data-col`);
  }
  assert.ok(html.includes("data-colall"), "no All toggle");
});
