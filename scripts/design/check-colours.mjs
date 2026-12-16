#!/usr/bin/env node
// Keeps raw Tailwind colour classes (gray-*, blue-*, white, ...) from coming
// back. Shared code (components, app, auth, lib, hooks, config) must use the
// dds ds-* colours only. Screens may not add more raw classes than the
// baseline in scripts/design/colour-baseline.json; lower counts are fine.
// Refresh the baseline after a cleanup with: npm run check:colours -- --update
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const baselinePath = path.join(root, "scripts/design/colour-baseline.json");
const STRICT = ["src/components", "src/app", "src/auth", "src/lib", "src/hooks", "src/config"];
const HUES =
  "white|black|gray|slate|zinc|neutral|stone|blue|sky|green|emerald|red|amber|yellow|indigo|orange|purple|cyan|teal|pink|violet|lime|rose|fuchsia";
const RAW = new RegExp(
  `(?<![\\w-])(?:[a-z-]+:)*(?:bg|text|border|ring|divide|placeholder|outline|from|to|via|fill|stroke)-(?:${HUES})(?:-\\d+)?(?:/\\d+)?(?![\\w-])`,
  "g",
);
// A dimmed scrim behind dialogs is allowed.
const ALLOWED = new Set(["bg-black/50", "bg-black/60", "bg-black/40"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}

const counts = {};
for (const file of walk(path.join(root, "src"))) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  const hits = (readFileSync(file, "utf8").match(RAW) ?? []).filter((c) => !ALLOWED.has(c));
  if (hits.length) counts[rel] = hits;
}

if (process.argv.includes("--update")) {
  const baseline = Object.fromEntries(
    Object.entries(counts)
      .filter(([f]) => !STRICT.some((d) => f.startsWith(`${d}/`)))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([f, hits]) => [f, hits.length]),
  );
  writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Baseline updated: ${Object.keys(baseline).length} files`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const problems = [];
for (const [file, hits] of Object.entries(counts)) {
  if (STRICT.some((d) => file.startsWith(`${d}/`))) {
    problems.push(`${file}: raw colour classes in shared code: ${[...new Set(hits)].join(", ")}`);
  } else if (hits.length > (baseline[file] ?? 0)) {
    problems.push(`${file}: ${hits.length} raw colour classes, baseline allows ${baseline[file] ?? 0}`);
  }
}
const total = Object.values(counts).reduce((n, h) => n + h.length, 0);
if (problems.length) {
  console.error(problems.join("\n"));
  console.error("\nUse the ds-* colours (bg-ds-surface, text-ds-text-muted, ...). See CLAUDE.md.");
  process.exit(1);
}
console.log(`Colours OK: shared code clean, ${total} raw classes left in screens (baseline).`);
