#!/usr/bin/env node
// Every docs/ folder has a README.md, and every markdown file in it is linked from that README.
// Exempt: TEMPLATE.md, README.md itself, and todo state folders (the board is derived, not indexed).
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const DOCS = join(ROOT, "docs");
const SKIP_DIRS = new Set(["ready", "ongoing", "done", "source", "sources", "notes"]);
const problems = [];

const walk = (dir) => {
  if (!existsSync(join(dir, "README.md"))) { problems.push(`${relative(ROOT, dir)}: missing README.md`); return; }
  const readme = readFileSync(join(dir, "README.md"), "utf8");
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name)) {
        walk(p);
        if (!readme.includes(`${name}/`) && !readme.includes(`(${name})`)) problems.push(`${relative(ROOT, p)}: not linked from ${relative(ROOT, join(dir, "README.md"))}`);
      }
    } else if (name.endsWith(".md") && name !== "README.md" && name !== "TEMPLATE.md") {
      if (!readme.includes(name)) problems.push(`${relative(ROOT, p)}: not listed in ${relative(ROOT, join(dir, "README.md"))}`);
    }
  }
};
walk(DOCS);
if (problems.length) { console.error(problems.map((p) => "doc-indexes: " + p).join("\n")); process.exit(1); }
console.log("doc-indexes: ok");
