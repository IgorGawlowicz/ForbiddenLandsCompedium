#!/usr/bin/env node
/**
 * Split database.json into topic files under public/data/.
 * Builds the references index from all entity ids plus known aliases.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SOURCE = join(ROOT, "..", "database.json");
const OUT_DIR = join(ROOT, "public", "data");

/** Maps reference targetIds to compendium entry ids or group paths. */
const REFERENCE_ALIASES = {
  lightAndDarkness: "exploration_light_darkness",
  huntingTable: "__group__:exploration/hunting-table",
  leadingTheWayMishaps: "__group__:exploration/lead-mishap",
  huntingMishaps: "__group__:exploration/hunt-mishap",
  foragingMishaps: "__group__:exploration/forage-mishap",
  fishingMishaps: "__group__:exploration/fish-mishap",
  makingCampMishaps: "__group__:exploration/camp-mishap",
  seaTravelMishaps: "__group__:exploration/sea-mishap",
  magicMishaps: "__group__:magic/magic-mishap",
  slashWounds: "__group__:injuries/slash",
  bluntForce: "__group__:injuries/blunt",
  stabWounds: "__group__:injuries/stab",
  horror: "__group__:injuries/horror",
  rule_broken: "rule_damage",
  rule_armor: "rule_damage",
  strength: "rule_attributes",
  agility: "rule_attributes",
  wits: "rule_attributes",
  empathy: "rule_attributes",
  discipline_healing: "__group__:magic/healing",
  discipline_shapeshifting: "__group__:magic/shapeshifting",
  discipline_awareness: "__group__:magic/awareness",
  discipline_symbolism: "__group__:magic/symbolism",
  discipline_stone_song: "__group__:magic/stone-song",
  discipline_blood_magic: "__group__:magic/blood-magic",
  discipline_death_magic: "__group__:magic/death-magic",
};

function walk(value, visit) {
  if (value == null) return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, visit);
    return;
  }
  if (typeof value === "object") {
    visit(value);
    for (const child of Object.values(value)) walk(child, visit);
  }
}

function collectEntityIndex(db) {
  const byId = {};
  const byType = {};

  walk(db, (node) => {
    if (typeof node.id !== "string" || !node.id) return;

    const type =
      node.type ??
      inferTypeFromId(node.id) ??
      "unknown";

    byId[node.id] = { id: node.id, type, name: node.name ?? node.injury ?? node.id };

    if (!byType[type]) byType[type] = [];
    if (!byType[type].includes(node.id)) {
      byType[type].push(node.id);
    }
  });

  for (const [alias, target] of Object.entries(REFERENCE_ALIASES)) {
    byId[alias] = {
      id: alias,
      type: "alias",
      name: alias,
      resolvesTo: target,
    };
  }

  return { byId, byType, aliases: REFERENCE_ALIASES };
}

function inferTypeFromId(id) {
  if (id.startsWith("kin_")) return "kin";
  if (id.startsWith("prof_")) return "profession";
  if (id.startsWith("skill_")) return "skill";
  if (id.startsWith("talent_")) return "talent";
  if (id.startsWith("spell_")) return "spell";
  if (id.startsWith("weapon_")) return "weapon";
  if (id.startsWith("armor_")) return "armor";
  if (id.startsWith("shield_")) return "armor";
  if (id.startsWith("condition_")) return "condition";
  if (id.startsWith("mishap_") || id.includes("_mishap_")) return "mishap";
  if (id.startsWith("crit_")) return "critical";
  if (id.startsWith("function_")) return "function";
  if (id.startsWith("hireling_")) return "hireling";
  if (id.startsWith("item_") || id.startsWith("gear_")) return "item";
  if (id.startsWith("rule_")) return "rule";
  if (id.startsWith("act_")) return "combat_action";
  if (id.startsWith("terrain_")) return "exploration";
  if (id.startsWith("hunt_")) return "exploration";
  return null;
}

function collectAllReferences(db) {
  const refs = [];

  walk(db, (node) => {
    if (!Array.isArray(node.references)) return;
    for (const ref of node.references) {
      if (ref?.targetId) refs.push(ref);
    }
  });

  return refs;
}

const db = JSON.parse(readFileSync(SOURCE, "utf-8"));

mkdirSync(OUT_DIR, { recursive: true });

const entityIndex = collectEntityIndex(db);
const allReferences = collectAllReferences(db);

const unresolved = [
  ...new Set(
    allReferences
      .map((ref) => ref.targetId)
      .filter((targetId) => !entityIndex.byId[targetId] && !REFERENCE_ALIASES[targetId]),
  ),
].sort();

const files = {
  "metadata.json": db.metadata,
  "references.json": {
    index: entityIndex,
    unresolved,
  },
  "characters.json": db.characters,
  "talents.json": db.talents,
  "combat.json": db.combat,
  "magic.json": db.magic,
  "exploration.json": db.exploration,
  "gear.json": db.gear,
  "stronghold.json": db.stronghold,
  "critical-injuries.json": db.criticalInjuries,
  "rules.json": db.rules,
  "adventurers-and-legends.json": db.adventurersAndLegends,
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
  version: 2,
  game: db.metadata?.game ?? "Forbidden Lands",
  files: Object.keys(files).filter((name) => files[name] != null),
};

writeFileSync(
  join(OUT_DIR, "manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf-8",
);

console.log(`Indexed ${Object.keys(entityIndex.byId).length} ids`);
console.log(`Aliases: ${Object.keys(REFERENCE_ALIASES).length}`);
if (unresolved.length) {
  console.warn(`Unresolved reference targets (${unresolved.length}):`);
  for (const id of unresolved) console.warn(`  - ${id}`);
}
console.log("Done.");
