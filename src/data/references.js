/** Shared reference resolution used by split script and the compendium app. */

export const REFERENCE_ALIASES = {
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

export function parseGroupTarget(value) {
  if (!value?.startsWith("__group__:")) return null;
  const [sectionId, groupId] = value.slice("__group__:".length).split("/");
  return sectionId && groupId ? { sectionId, groupId } : null;
}

/**
 * Resolve a reference targetId to either an entry id or a nav group.
 * Returns { kind: 'entry', entryId } | { kind: 'group', sectionId, groupId } | null
 */
export function resolveReferenceTarget(targetId, entryById) {
  if (!targetId) return null;

  if (entryById.has(targetId)) {
    return { kind: "entry", entryId: targetId };
  }

  const alias = REFERENCE_ALIASES[targetId];
  if (!alias) return null;

  const group = parseGroupTarget(alias);
  if (group) return { kind: "group", ...group };

  if (entryById.has(alias)) {
    return { kind: "entry", entryId: alias };
  }

  return null;
}

export function getEntryReferences(entry, entryById) {
  const refs = entry?.data?.references;
  if (!Array.isArray(refs)) return [];

  return refs.map((ref) => {
    const resolved = resolveReferenceTarget(ref.targetId, entryById);
    const targetEntry = resolved?.kind === "entry" ? entryById.get(resolved.entryId) : null;

    return {
      ...ref,
      resolved,
      label: targetEntry?.name ?? ref.targetId,
      available: Boolean(resolved),
    };
  });
}
