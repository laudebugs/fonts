// Keeps docs/todos/board.html up to date while you work. It polls every few seconds, cheaply, and rebuilds the board when
//   - a todo file under docs/todos/{ready,ongoing,done} is added, removed or changed,
//   - docs/todos/owner-decisions.json, board-notes.json or board.config.json changes,
//   - a branch that can carry a claim (<claimBranchPrefix>*) or the main branch moves, or HEAD moves.
// The page is built with --live, so an open board.html reloads itself after each rebuild (the tab, the open todo and the time step
// stay, because they live in the URL hash; typed answers are kept in the browser).
// Usage: node scripts/watch-todo-board.mjs [--interval 3] [--out docs/todos/board.html] [--once]
//   --interval N  seconds between two polls (default 3, at least 1)
//   --once        build once and exit (to try the setup)
// Stop it with Ctrl+C.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { escapeRegExp, loadConfig, STATES } from "./lib/todos.mjs";

const SETTLE_DELAY_MS = 400; // wait this long after a change so a burst of writes gives one rebuild

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const todosDir = join(root, "docs/todos");
const USAGE = "Usage: node scripts/watch-todo-board.mjs [--interval 3] [--out docs/todos/board.html] [--once]";
const argv = process.argv.slice(2);
const flag = (name) => argv.indexOf(name);
const valueOf = (name) => (flag(name) >= 0 ? argv[flag(name) + 1] : undefined);
const known = new Set(["--interval", "--out", "--once"]);
const bad = argv.some((a, i) => a.startsWith("--") ? !known.has(a) : !["--interval", "--out"].includes(argv[i - 1]));
if (bad || (flag("--interval") >= 0 && !(Number(valueOf("--interval")) > 0)) || (flag("--out") >= 0 && !valueOf("--out"))) {
  console.error(USAGE);
  process.exit(2);
}
const seconds = Math.max(1, Number(valueOf("--interval") ?? 3));
const once = flag("--once") >= 0;
const out = resolve(root, valueOf("--out") ?? "docs/todos/board.html");
{
  const rel = relative(root, out);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) { console.error(`--out must name a file inside the project (${root}), but it is ${out}.\n${USAGE}`); process.exit(2); }
}
const { config } = loadConfig(root);
// A claim branch starts with the prefix right after refs/heads/ or refs/remotes/<remote>/, and so does the main branch.
const watched = new RegExp(`^[0-9a-f]+ refs/(?:heads/|remotes/[^/]+/)(?:${escapeRegExp(config.claimBranchPrefix)}|${escapeRegExp(config.mainBranch)}$)`);

const git = (args) => {
  try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
};
const stamp = (path) => {
  try { const s = statSync(path); return `${s.mtimeMs}:${s.size}`; } catch { return "-"; }
};

// One string that changes when anything the board reads changes. A poll costs a directory listing, a few stat calls and two
// git processes.
function signature() {
  const parts = [];
  for (const folder of STATES) {
    const dir = join(todosDir, folder);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) parts.push(`${folder}/${f}:${stamp(join(dir, f))}`);
  }
  for (const f of ["owner-decisions.json", "board-notes.json", "board.config.json"]) parts.push(`${f}:${stamp(join(todosDir, f))}`);
  const refs = git(["for-each-ref", "--format=%(objectname) %(refname)", "refs/heads/", "refs/remotes/"])
    .split("\n")
    .filter((l) => watched.test(l));
  parts.push(...refs, `HEAD:${git(["rev-parse", "HEAD"])}`);
  return parts.join("\n");
}

const clock = () => new Date().toTimeString().slice(0, 8);
function build(reason) {
  const r = spawnSync(process.execPath, [join(root, "scripts/build-todo-board.mjs"), "--live", "--out", out], { cwd: root, encoding: "utf8" });
  const lastLine = (r.stdout || "").trim().split("\n").pop();
  if (r.status === 0) console.log(`[${clock()}] rebuilt (${reason}): ${lastLine}`);
  else console.error(`[${clock()}] the build failed (${reason}):\n${(r.stderr || r.stdout || "").trim()}`);
  return r.status === 0;
}

if (!existsSync(todosDir)) {
  console.error("docs/todos was not found. Run this script from a project that has the todo board installed.");
  process.exit(1);
}
let last = signature();
const ok = build("first build");
console.log(`Board: ${pathToFileURL(out).href}`);
if (once) process.exit(ok ? 0 : 1);
console.log(`Watching every ${seconds} s. Open the board once; it reloads itself after each rebuild. Press Ctrl+C to stop.`);

let busy = false;
const timer = setInterval(() => {
  if (busy) return;
  let now;
  try { now = signature(); } catch (e) { console.error(`[${clock()}] watch error: ${e.message}`); return; }
  if (now === last) return;
  busy = true;
  // Wait a moment and look again, so that a save in two steps (or a git checkout) is built once.
  setTimeout(() => {
    try {
      const settled = signature();
      const old = new Set(last.split("\n")), fresh = settled.split("\n").filter((l) => !old.has(l));
      last = settled;
      build(fresh.length ? fresh[0].split(":")[0].replace(/^[0-9a-f]{40,64} /, "") : "a file was removed");
    } catch (e) {
      console.error(`[${clock()}] watch error: ${e.message}`);
    } finally { busy = false; }
  }, SETTLE_DELAY_MS);
}, seconds * 1000);
const stop = () => { clearInterval(timer); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
