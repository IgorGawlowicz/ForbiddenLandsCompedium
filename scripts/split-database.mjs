#!/usr/bin/env node
/**
 * Split the root database.json into topic files under public/data/.
 * Run from compendium/: node scripts/split-database.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SOURCE = join(ROOT, "..", "database.json");
const OUT_DIR = join(ROOT, "public", "data");

const db = JSON.parse(readFileSync(SOURCE, "utf-8"));

mkdirSync(OUT_DIR, { recursive: true });

const files = {
  "metadata.json": db.metadata,
  "characters.json": db.characters,
  "talents.json": db.talents,
  "combat.json": db.combat,
  "magic.json": db.magic,
  "exploration.json": db.exploration,
  "gear.json": db.gear,
  "stronghold.json": db.stronghold,
  "critical-injuries.json": db.criticalInjuries,
  "rules.json": db.rules,
};

for (const [name, data] of Object.entries(files)) {
  if (data == null) {
    console.warn(`Skipping missing section: ${name}`);
    continue;
  }
  const path = join(OUT_DIR, name);
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, "utf-8");
  console.log(`Wrote ${path}`);
}

const manifest = {
  version: 1,
  game: db.metadata?.game ?? "Forbidden Lands",
  files: Object.keys(files).filter((name) => files[name] != null),
};

writeFileSync(
  join(OUT_DIR, "manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf-8",
);

console.log("Done.");
