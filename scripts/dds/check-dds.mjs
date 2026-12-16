#!/usr/bin/env node
// Fails when a vendored dds file differs from the hash recorded at sync time,
// so dds files are changed only through scripts/dds/sync-dds.mjs.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pin = JSON.parse(readFileSync(path.join(root, "src/dds/dds-pin.json"), "utf8"));

let failed = 0;
for (const [file, { sha256 }] of Object.entries(pin.files)) {
  const full = path.join(root, file);
  if (!existsSync(full)) {
    console.error(`missing: ${file}`);
    failed += 1;
    continue;
  }
  const actual = createHash("sha256").update(readFileSync(full)).digest("hex");
  if (actual !== sha256) {
    console.error(`changed by hand: ${file} (re-run scripts/dds/sync-dds.mjs)`);
    failed += 1;
  }
}
if (failed) {
  process.exit(1);
}
console.log(`dds ${pin.commit.slice(0, 7)}: ${Object.keys(pin.files).length} files match`);
