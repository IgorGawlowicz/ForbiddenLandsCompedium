import { NAV_SECTIONS } from "./sections";

/** Find sidebar nav location for an entry. */
export function findNavForEntry(entry) {
  if (!entry) return null;

  for (const section of NAV_SECTIONS) {
    for (const group of section.groups) {
      if (entry.section === section.id && group.filter(entry)) {
        return { sectionId: section.id, groupId: group.id };
      }
    }
  }

  return { sectionId: entry.section, groupId: NAV_SECTIONS.find((s) => s.id === entry.section)?.groups[0]?.id };
}

export function findNavForGroup(sectionId, groupId) {
  const section = NAV_SECTIONS.find((s) => s.id === sectionId);
  const group = section?.groups.find((g) => g.id === groupId);
  if (!section || !group) return null;
  return { sectionId, groupId };
}
