#!/usr/bin/env node
// Copies the dds (Datasance Design System) files the console uses from a
// local checkout of Datasance/dds, and records the dds commit and a SHA-256
// for each file in src/dds/dds-pin.json.
//
//   node scripts/dds/sync-dds.mjs ../dds
//
// dds is an internal repository, so the files are vendored here rather than
// installed. Never edit a vendored file by hand: change dds, then sync.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ddsDir = path.resolve(process.argv[2] ?? process.env.DDS_DIR ?? "../dds");

// dds path -> console path
export const FILES = {
  "tokens/tokens.css": "src/dds/tokens.css",
  "components/dds.css": "src/dds/dds.css",
  "diagrams/archify/fonts/Geist-Variable.woff2": "src/dds/fonts/Geist-Variable.woff2",
  "diagrams/archify/fonts/GeistMono-Variable.woff2": "src/dds/fonts/GeistMono-Variable.woff2",
  "diagrams/archify/fonts/OFL.txt": "src/dds/fonts/OFL.txt",
  "logo/symbol/cairn-24-dark.svg": "src/assets/branding/datasance/cairn-24-dark.svg",
  "logo/symbol/cairn-24.svg": "src/assets/branding/datasance/cairn-24-light.svg",
  "logo/lockups/datasance/datasance-horizontal-dark.svg":
    "src/assets/branding/datasance/datasance-horizontal-dark.svg",
  "logo/lockups/datasance/datasance-horizontal-light.svg":
    "src/assets/branding/datasance/datasance-horizontal-light.svg",
  "logo/favicon/favicon.ico": "public/branding/datasance/favicon.ico",
  "logo/favicon/favicon.svg": "public/branding/datasance/favicon.svg",
  "logo/favicon/apple-touch-icon.png": "public/branding/datasance/apple-touch-icon.png",
  "logo/favicon/icon-192.png": "public/branding/datasance/icon-192.png",
  "logo/favicon/icon-512.png": "public/branding/datasance/icon-512.png",
};

// dds platform icons the console uses (src/components/ui/PlatformIcon.tsx),
// both colourways at 16 px (tables) and 24 px (navigation, headers, tiles).
export const PLATFORM_ICONS = [
  "application",
  "certificate",
  "config-map",
  "control-plane",
  "controller",
  "edgelet",
  "edgelet-node",
  "knowledge",
  "knowledge-catalog",
  "message-stream",
  "microservice",
  "model",
  "model-catalog",
  "nats",
  "registry",
  "role",
  "router",
  "secret",
  "service",
  "system-microservice",
  "system-node",
  "user",
  "volume",
];
for (const name of PLATFORM_ICONS) {
  for (const theme of ["dark", "light"]) {
    for (const size of [16, 24]) {
      FILES[`icons/platform/${theme}/${size}/${name}.svg`] =
        `src/dds/icons/platform/${theme}/${size}/${name}.svg`;
    }
  }
}

const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

function main() {
  const commit = execFileSync("git", ["-C", ddsDir, "rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const files = {};
  for (const [from, to] of Object.entries(FILES)) {
    const target = path.join(root, to);
    mkdirSync(path.dirname(target), { recursive: true });
    copyFileSync(path.join(ddsDir, from), target);
    files[to] = { from, sha256: sha256(target) };
  }
  const pin = { repository: "Datasance/dds", commit, files };
  writeFileSync(path.join(root, "src/dds/dds-pin.json"), `${JSON.stringify(pin, null, 2)}\n`);
  console.log(`dds ${commit.slice(0, 7)}: ${Object.keys(files).length} files synced`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
