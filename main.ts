// Nested JSON -> dotted-column CSV. Column names are built once in a
// key trie (each node caches its full dotted name), so repeated rows
// never rebuild prefix strings. Arrays stay compact JSON text.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const NEEDS_QUOTE = /[",\n\r]/;
const quote = (s) =>
  NEEDS_QUOTE.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;

const root = { name: "", kids: new Map(), pos: 0 };
const cols = [];

function walk(obj, node, row) {
  for (const k in obj) {
    let child = node.kids.get(k);
    if (child === undefined) {
      child = {
        name: node === root ? k : node.name + "." + k,
        kids: new Map(),
        pos: 0,
        leaf: false,
      };
      node.kids.set(k, child);
      cols.push(child);
    }
    const v = obj[k];
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      walk(v, child, row);
    } else {
      child.leaf = true;
      if (typeof v === "string") row.push(child, quote(v));
      else if (v === null) row.push(child, "");
      else if (typeof v === "object") row.push(child, quote(JSON.stringify(v)));
      else row.push(child, String(v));
    }
  }
}

let src, dst;
if (process.argv.length > 3) {
  src = process.argv[2];
  dst = process.argv[3];
} else {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const name = readdirSync(inDir).find((f) => f.endsWith(".in"));
  src = inDir + "/" + name;
  dst = outDir + "/" + name.slice(0, -3) + ".out";
}

const data = JSON.parse(readFileSync(src, "utf8"));
const rows = new Array(data.length);
for (let i = 0; i < data.length; i++) {
  const row = [];
  walk(data[i], root, row);
  rows[i] = row;
}

// Only leaf nodes are columns (a node can be an object prefix in one
// row and a leaf in another). Distinct paths can share one dotted
// name ("a.b" as a key vs a -> b), so equal names share a position.
const leaves = cols.filter((c) => c.leaf);
leaves.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
const header = [];
for (const c of leaves) {
  if (header.length === 0 || header[header.length - 1] !== c.name) {
    header.push(c.name);
  }
  c.pos = header.length - 1;
}

const ncol = header.length;
const parts = new Array(rows.length + 1);
parts[0] = header.map(quote).join(",");
for (let i = 0; i < rows.length; i++) {
  const cells = new Array(ncol).fill("");
  const row = rows[i];
  for (let j = 0; j < row.length; j += 2) cells[row[j].pos] = row[j + 1];
  parts[i + 1] = cells.join(",");
}
writeFileSync(dst, parts.join("\n") + "\n");
