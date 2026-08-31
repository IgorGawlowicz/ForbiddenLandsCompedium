import { RULE_SECTION_LABELS } from "./buildIndex";

export const NAV_SECTIONS = [
  {
    id: "rules",
    label: "Rules",
    groups: Object.entries(RULE_SECTION_LABELS).map(([key, label]) => ({
      id: key,
      label,
      filter: (entry) => entry.section === "rules" && entry.group?.startsWith(key),
    })),
  },
  {
    id: "characters",
    label: "Characters",
    groups: [
      { id: "kin", label: "Kin", filter: (e) => e.category === "Kin" },
      { id: "profession", label: "Professions", filter: (e) => e.category === "Profession" },
      { id: "skill", label: "Skills", filter: (e) => e.category === "Skill" },
    ],
  },
  {
    id: "talents",
    label: "Talents",
    groups: [
      { id: "kin-talent", label: "Kin Talents", filter: (e) => e.category === "Kin Talent" },
      {
        id: "profession-talent",
        label: "Profession Talents",
        filter: (e) => e.category === "Profession Talent",
      },
      { id: "general-talent", label: "General Talents", filter: (e) => e.category === "General Talent" },
    ],
  },
  {
    id: "combat",
    label: "Combat",
    groups: [
      { id: "condition", label: "Conditions", filter: (e) => e.category === "Condition" },
    ],
  },
  {
    id: "magic",
    label: "Magic",
    groups: [
      { id: "magic-mishap", label: "Magic Mishaps", filter: (e) => e.category === "Magic Mishap" },
      { id: "general-spell", label: "General Spells", filter: (e) => e.category === "General Spell" },
      { id: "healing", label: "Healing", filter: (e) => e.category === "Healing Spell" },
      { id: "shapeshifting", label: "Shapeshifting", filter: (e) => e.category === "Shapeshifting Spell" },
      { id: "awareness", label: "Awareness", filter: (e) => e.category === "Awareness Spell" },
      { id: "symbolism", label: "Symbolism", filter: (e) => e.category === "Symbolism Spell" },
      { id: "stone-song", label: "Stone Song", filter: (e) => e.category === "Stone Song Spell" },
      { id: "blood-magic", label: "Blood Magic", filter: (e) => e.category === "Blood Magic Spell" },
      { id: "death-magic", label: "Death Magic", filter: (e) => e.category === "Death Magic Spell" },
    ],
  },
  {
    id: "exploration",
    label: "Exploration",
    groups: [
      { id: "terrain", label: "Terrain", filter: (e) => e.category === "Terrain" },
      { id: "hiking", label: "Hiking", filter: (e) => e.id === "exploration_hiking" },
      { id: "light-dark", label: "Light & Darkness", filter: (e) => e.id === "exploration_light_darkness" },
      { id: "hunting-table", label: "Hunting Table", filter: (e) => e.category === "Hunting Table" },
      { id: "lead-mishap", label: "Leading the Way Mishaps", filter: (e) => e.category === "Leading the Way Mishap" },
      { id: "hunt-mishap", label: "Hunting Mishaps", filter: (e) => e.category === "Hunting Mishap" },
      { id: "forage-mishap", label: "Foraging Mishaps", filter: (e) => e.category === "Foraging Mishap" },
      { id: "fish-mishap", label: "Fishing Mishaps", filter: (e) => e.category === "Fishing Mishap" },
      { id: "camp-mishap", label: "Making Camp Mishaps", filter: (e) => e.category === "Making Camp Mishap" },
      { id: "sea-mishap", label: "Sea Travel Mishaps", filter: (e) => e.category === "Sea Travel Mishap" },
    ],
  },
  {
    id: "gear",
    label: "Gear",
    groups: [
      { id: "trade", label: "Trade Goods", filter: (e) => e.category === "Trade Good" },
      { id: "craft-melee", label: "Melee Weapons", filter: (e) => e.category === "Melee Weapon" },
      { id: "craft-ranged", label: "Ranged Weapons", filter: (e) => e.category === "Ranged Weapon" },
      { id: "craft-armor", label: "Armor", filter: (e) => e.category === "Armor" },
      { id: "meansOfTransportation", label: "Transport", filter: (e) => e.category === "Transport" },
      { id: "tools", label: "Tools", filter: (e) => e.category === "Tools" },
      { id: "rawMaterials", label: "Raw Materials", filter: (e) => e.category === "Raw Materials" },
      { id: "animals", label: "Animals", filter: (e) => e.category === "Animals" },
      { id: "services", label: "Services", filter: (e) => e.category === "Services" },
    ],
  },
  {
    id: "stronghold",
    label: "Stronghold",
    groups: [
      { id: "functions", label: "Functions", filter: (e) => e.category === "Stronghold Function" },
      { id: "buildings", label: "Buildings", filter: (e) => e.category === "Buildings" },
      { id: "hirelings", label: "Hirelings", filter: (e) => e.category === "Hireling" },
    ],
  },
  {
    id: "injuries",
    label: "Critical Injuries",
    groups: [
      { id: "slash", label: "Slash Wounds", filter: (e) => e.group === "slashWounds" },
      { id: "blunt", label: "Blunt Force", filter: (e) => e.group === "bluntForce" },
      { id: "stab", label: "Stab Wounds", filter: (e) => e.group === "stabWounds" },
      { id: "other", label: "Other", filter: (e) => e.group === "others" },
      { id: "horror", label: "Horror", filter: (e) => e.group === "horror" },
    ],
  },
];

function sortEntries(entries, sectionId, groupId) {
  const mishapGroups = new Set([
    "magic-mishap",
    "lead-mishap",
    "hunt-mishap",
    "forage-mishap",
    "fish-mishap",
    "camp-mishap",
    "sea-mishap",
  ]);
  const injuryGroups = new Set(["slash", "blunt", "stab", "other", "horror"]);

  if (mishapGroups.has(groupId) || (sectionId === "injuries" && injuryGroups.has(groupId))) {
    return [...entries].sort((a, b) => {
      const aRange = a.data?.range?.[0];
      const bRange = b.data?.range?.[0];
      if (typeof aRange === "number" && typeof bRange === "number") {
        return aRange - bRange;
      }
      return a.name.localeCompare(b.name);
    });
  }

  return [...entries].sort((a, b) => a.name.localeCompare(b.name));
}

export function getGroupEntries(entries, sectionId, groupId) {
  const section = NAV_SECTIONS.find((s) => s.id === sectionId);
  if (!section) return [];

  const group = section.groups.find((g) => g.id === groupId);
  if (!group) return [];

  const filtered = entries.filter((e) => e.section === sectionId && group.filter(e));
  return sortEntries(filtered, sectionId, groupId);
}
