const DISCIPLINE_LABELS = {
  healing: "Healing",
  shapeshifting: "Shapeshifting",
  awareness: "Awareness",
  symbolism: "Symbolism",
  stoneSong: "Stone Song",
  bloodMagic: "Blood Magic",
  deathMagic: "Death Magic",
};

const PROFESSION_LABELS = {
  druid: "Druid",
  fighter: "Fighter",
  hunter: "Hunter",
  minstrel: "Minstrel",
  peddler: "Peddler",
  rider: "Rider",
  rogue: "Rogue",
  sorcerer: "Sorcerer",
};

const INJURY_GROUP_LABELS = {
  slashWounds: "Slash Wounds",
  bluntForce: "Blunt Force",
  stabWounds: "Stab Wounds",
  others: "Other Injuries",
  horror: "Horror",
};

const RULE_SECTION_LABELS = {
  coreMechanics: "Core Mechanics",
  characterCreation: "Character Creation",
  combatRules: "Combat Rules",
  travelRules: "Travel Rules",
  magicRules: "Magic Rules",
  strongholdRules: "Stronghold Rules",
  conditions: "Conditions & Survival",
  specialDamage: "Special Damage",
  experience: "Experience",
  gameplay: "Gameplay",
};

const LEGEND_SECTION_LABELS = {
  referenceGuide: "Reference Guide",
  childhood: "Childhood",
  profession: "Profession",
  professionTalents: "Profession Talents",
  formativeEvents: "Formative Events",
  howDidYouMeet: "How Did You Meet?",
  legendGenerator: "Legend Generator",
  monsterGenerator: "Monster Generator",
};

function collectSearchText(value) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(collectSearchText).join(" ");
  }
  if (typeof value === "object") {
    return Object.values(value).map(collectSearchText).join(" ");
  }
  return "";
}

function formatRange(range) {
  if (range == null) return "";
  if (Array.isArray(range)) {
    if (range.length === 1) return String(range[0]);
    if (range.length === 2) return `${range[0]}–${range[1]}`;
    return range.join(", ");
  }
  return String(range);
}

function makeEntry({ id, name, section, category, subtitle, data, group }) {
  const searchText = collectSearchText({ name, subtitle, category, group, ...data }).toLowerCase();
  return {
    id,
    name,
    section,
    category,
    subtitle,
    data,
    group,
    searchText,
    references: Array.isArray(data?.references) ? data.references : [],
  };
}

function addChildhoodEntries(entries, childhoodData) {
  if (!childhoodData) return;
  
  for (const kinGroup of childhoodData) {
    entries.push(
      makeEntry({
        id: `childhood_${kinGroup.kin.toLowerCase().replace(/\s/g, '_')}`,
        name: `${kinGroup.kin} Childhood`,
        section: "legends",
        category: "Childhood",
        subtitle: `${kinGroup.entries.length} entries`,
        data: { kin: kinGroup.kin, entries: kinGroup.entries },
      }),
    );
  }
}

function addProfessionTalentEntries(entries, talentsData) {
  if (!talentsData?.table) return;
  
  for (const professionGroup of talentsData.table) {
    entries.push(
      makeEntry({
        id: `talent_${professionGroup.profession.toLowerCase().replace(/\s/g, '_')}`,
        name: `${professionGroup.profession} Talents`,
        section: "legends",
        category: "Profession Talent",
        subtitle: `${professionGroup.entries.length} entries`,
        data: { profession: professionGroup.profession, entries: professionGroup.entries },
      }),
    );
  }
}

function addFormativeEventEntries(entries, eventsData) {
  if (!eventsData) return;
  
  for (const professionGroup of eventsData) {
    entries.push(
      makeEntry({
        id: `event_${professionGroup.profession.toLowerCase().replace(/\s/g, '_')}`,
        name: `${professionGroup.profession} Formative Events`,
        section: "legends",
        category: "Formative Event",
        subtitle: `${professionGroup.entries.length} entries`,
        data: { profession: professionGroup.profession, entries: professionGroup.entries },
      }),
    );
  }
}

function addHowDidYouMeetEntries(entries, meetData) {
  if (!meetData) return;
  
  for (const meet of meetData) {
    entries.push(
      makeEntry({
        id: `meet_${meet.range.replace('-', '_')}`,
        name: meet.name,
        section: "legends",
        category: "How Did You Meet?",
        subtitle: `Roll ${meet.range}`,
        data: meet,
      }),
    );
  }
}

function addLegendGeneratorEntries(entries, generatorData) {
  if (!generatorData) return;
  
  // Add each table as a separate entry
  const tableNames = {
    age: "Legend Age",
    who: "Legend Character",
    sought: "Legend Goal",
    because: "Legend Motivation",
    location: "Legend Location",
    distance: "Legend Distance",
    terrainType: "Legend Terrain",
    direction: "Legend Direction",
    whatHappened: "Legend Event",
    itIsSaid: "Legend Treasure"
  };
  
  for (const [tableKey, tableData] of Object.entries(generatorData)) {
    if (Array.isArray(tableData)) {
      entries.push(
        makeEntry({
          id: `legend_${tableKey}`,
          name: tableNames[tableKey] ?? tableKey,
          section: "legends",
          category: "Legend Generator",
          subtitle: `${tableData.length} entries`,
          data: { table: tableKey, entries: tableData },
        }),
      );
    }
  }
}

function addMonsterGeneratorEntries(entries, monsterData) {
  if (!monsterData) return;
  
  const tableNames = {
    size: "Monster Size",
    diet: "Monster Diet",
    limbs: "Monster Limbs",
    head: "Monster Head",
    armor: "Monster Armor",
    tail: "Monster Tail",
    movement: "Monster Movement",
    skills: "Monster Skills",
    traits: "Monster Traits",
    weaknesses: "Monster Weaknesses",
    motivations: "Monster Motivations",
    attacks: "Monster Attacks",
    sampleAttacks: "Monster Sample Attacks"
  };
  
  for (const [tableKey, tableData] of Object.entries(monsterData)) {
    if (Array.isArray(tableData)) {
      entries.push(
        makeEntry({
          id: `monster_${tableKey}`,
          name: tableNames[tableKey] ?? tableKey,
          section: "legends",
          category: "Monster Generator",
          subtitle: `${tableData.length} entries`,
          data: { table: tableKey, entries: tableData },
        }),
      );
    } else if (typeof tableData === 'object' && tableData !== null) {
      for (const [subKey, subData] of Object.entries(tableData)) {
        if (Array.isArray(subData)) {
          entries.push(
            makeEntry({
              id: `monster_attacks_${subKey}`,
              name: `Monster Attacks - ${subKey}`,
              section: "legends",
              category: "Monster Generator",
              subtitle: `${subData.length} entries`,
              data: { table: `attacks_${subKey}`, entries: subData },
            }),
          );
        }
      }
    }
  }
}

export function buildEntryMap(entries) {
  return new Map(entries.map((entry) => [entry.id, entry]));
}

function addMishaps(entries, items, section, category) {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.mishap ?? `Roll ${formatRange(item.range)}`,
        section,
        category,
        subtitle: formatRange(item.range),
        data: item,
        group: category,
      }),
    );
  }
}

function flattenRulesObject(entries, node, sectionPath, categoryPath) {
  if (!node || typeof node !== "object") return;

  if (node.id && (node.name || node.description)) {
    entries.push(
      makeEntry({
        id: node.id,
        name: node.name ?? node.id,
        section: "rules",
        category: categoryPath.join(" › ") || "Rule",
        subtitle: RULE_SECTION_LABELS[sectionPath[0]] ?? sectionPath[0],
        data: node,
        group: sectionPath.join("/"),
      }),
    );
  }

  if (Array.isArray(node.rules)) {
    for (const sub of node.rules) {
      if (!sub?.id) continue;
      entries.push(
        makeEntry({
          id: sub.id,
          name: sub.name ?? sub.id.replace(/^rule_/, "").replace(/_/g, " "),
          section: "rules",
          category: `${categoryPath.join(" › ") || "Rule"} › Detail`,
          subtitle: node.name ?? categoryPath.at(-1),
          data: { ...sub, parentId: node.id },
          group: sectionPath.join("/"),
        }),
      );
    }
  }

  if (Array.isArray(node.slowActions)) {
    for (const action of node.slowActions) {
      entries.push(
        makeEntry({
          id: action.id,
          name: action.name,
          section: "rules",
          category: "Slow Action",
          subtitle: action.skill ?? "Slow action",
          data: action,
          group: sectionPath.join("/"),
        }),
      );
    }
  }

  if (Array.isArray(node.fastActions)) {
    for (const action of node.fastActions) {
      entries.push(
        makeEntry({
          id: action.id,
          name: action.name,
          section: "rules",
          category: "Fast Action",
          subtitle: action.skill ?? "Fast action",
          data: action,
          group: sectionPath.join("/"),
        }),
      );
    }
  }

  for (const [key, value] of Object.entries(node)) {
    if (
      ["rules", "slowActions", "fastActions", "id", "name", "description"].includes(key)
    ) {
      continue;
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
      flattenRulesObject(
        entries,
        value,
        sectionPath,
        [...categoryPath, node.name ?? key].filter(Boolean),
      );
    }
  }
}

function indexRules(entries, rulesRoot) {
  for (const [sectionKey, sectionValue] of Object.entries(rulesRoot ?? {})) {
    const sectionLabel = RULE_SECTION_LABELS[sectionKey] ?? sectionKey;

    for (const [topicKey, topicValue] of Object.entries(sectionValue ?? {})) {
      if (!topicValue || typeof topicValue !== "object") continue;

      flattenRulesObject(
        entries,
        topicValue,
        [sectionKey, topicKey],
        [sectionLabel],
      );
    }
  }
}

export function buildIndex(db) {
  const entries = [];

  for (const kin of db.characters?.kins ?? []) {
    entries.push(
      makeEntry({
        id: kin.id,
        name: kin.name,
        section: "characters",
        category: "Kin",
        subtitle: `Key attribute: ${kin.keyAttribute}`,
        data: kin,
      }),
    );
  }

  for (const profession of db.characters?.professions ?? []) {
    entries.push(
      makeEntry({
        id: profession.id,
        name: profession.name,
        section: "characters",
        category: "Profession",
        subtitle: `Key attribute: ${profession.keyAttribute}`,
        data: profession,
      }),
    );
  }

  for (const skill of db.characters?.skills ?? []) {
    entries.push(
      makeEntry({
        id: skill.id,
        name: skill.name,
        section: "characters",
        category: "Skill",
        subtitle: skill.attribute,
        data: skill,
      }),
    );
  }

  for (const talent of db.talents?.kinTalents ?? []) {
    entries.push(
      makeEntry({
        id: talent.id,
        name: talent.name,
        section: "talents",
        category: "Kin Talent",
        subtitle: talent.kin,
        data: talent,
      }),
    );
  }

  for (const [professionKey, talents] of Object.entries(db.talents?.professionTalents ?? {})) {
    for (const talent of talents) {
      entries.push(
        makeEntry({
          id: talent.id,
          name: talent.name,
          section: "talents",
          category: "Profession Talent",
          subtitle: PROFESSION_LABELS[professionKey] ?? professionKey,
          data: { ...talent, profession: professionKey },
        }),
      );
    }
  }

  for (const talent of db.talents?.generalTalents ?? []) {
    entries.push(
      makeEntry({
        id: talent.id,
        name: talent.name,
        section: "talents",
        category: "General Talent",
        data: talent,
      }),
    );
  }

  for (const condition of db.combat?.conditions ?? []) {
    entries.push(
      makeEntry({
        id: condition.id,
        name: condition.name,
        section: "combat",
        category: "Condition",
        data: condition,
      }),
    );
  }

  addMishaps(entries, db.magic?.magicMishaps, "magic", "Magic Mishap");

  for (const spell of db.magic?.generalSpells ?? []) {
    entries.push(
      makeEntry({
        id: spell.id,
        name: spell.name,
        section: "magic",
        category: "General Spell",
        subtitle: `Rank ${spell.rank}`,
        data: spell,
      }),
    );
  }

  for (const [disciplineKey, spells] of Object.entries(db.magic?.disciplines ?? {})) {
    for (const spell of spells) {
      entries.push(
        makeEntry({
          id: spell.id,
          name: spell.name,
          section: "magic",
          category: `${DISCIPLINE_LABELS[disciplineKey] ?? disciplineKey} Spell`,
          subtitle: `Rank ${spell.rank}`,
          data: { ...spell, discipline: disciplineKey },
        }),
      );
    }
  }

  for (const terrain of db.exploration?.terrainTypes ?? []) {
    entries.push(
      makeEntry({
        id: terrain.id,
        name: terrain.name,
        section: "exploration",
        category: "Terrain",
        subtitle: terrain.movement,
        data: terrain,
      }),
    );
  }

  if (db.exploration?.hiking) {
    entries.push(
      makeEntry({
        id: "exploration_hiking",
        name: "Hiking Rates",
        section: "exploration",
        category: "Travel Rule",
        data: db.exploration.hiking,
      }),
    );
  }

  if (db.exploration?.lightAndDarkness) {
    entries.push(
      makeEntry({
        id: "exploration_light_darkness",
        name: "Light & Darkness",
        section: "exploration",
        category: "Travel Table",
        data: db.exploration.lightAndDarkness,
      }),
    );
  }

  addMishaps(entries, db.exploration?.leadingTheWayMishaps, "exploration", "Leading the Way Mishap");
  addMishaps(entries, db.exploration?.huntingMishaps, "exploration", "Hunting Mishap");
  addMishaps(entries, db.exploration?.foragingMishaps, "exploration", "Foraging Mishap");
  addMishaps(entries, db.exploration?.fishingMishaps, "exploration", "Fishing Mishap");
  addMishaps(entries, db.exploration?.makingCampMishaps, "exploration", "Making Camp Mishap");
  addMishaps(entries, db.exploration?.seaTravelMishaps, "exploration", "Sea Travel Mishap");

  for (const row of db.exploration?.huntingTable ?? []) {
    entries.push(
      makeEntry({
        id: row.id,
        name: row.animal,
        section: "exploration",
        category: "Hunting Table",
        subtitle: `Difficulty ${row.difficulty}`,
        data: row,
      }),
    );
  }

  for (const item of db.gear?.tradeGoods ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Trade Good",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.meleeWeapons ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Melee Weapon",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.rangedWeapons ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Ranged Weapon",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.armorItems ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Armor",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.meansOfTransportation ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Transport",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.tools ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Tools",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.rawMaterials ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Raw Materials",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.animals ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Animals",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const item of db.gear?.commonServices ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "gear",
        category: "Services",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const fn of db.stronghold?.functions ?? []) {
    entries.push(
      makeEntry({
        id: fn.id,
        name: fn.name,
        section: "stronghold",
        category: "Stronghold Function",
        data: fn,
      }),
    );
  }

  for (const item of db.stronghold?.buildings ?? []) {
    entries.push(
      makeEntry({
        id: item.id,
        name: item.name,
        section: "stronghold",
        category: "Buildings",
        subtitle: item.price,
        data: item,
      }),
    );
  }

  for (const hireling of db.stronghold?.hirelings ?? []) {
    entries.push(
      makeEntry({
        id: hireling.id,
        name: hireling.name,
        section: "stronghold",
        category: "Hireling",
        subtitle: hireling.salary,
        data: hireling,
      }),
    );
  }

  for (const [groupKey, injuries] of Object.entries(db.criticalInjuries ?? {})) {
    for (const injury of injuries ?? []) {
      entries.push(
        makeEntry({
          id: injury.id,
          name: injury.injury,
          section: "injuries",
          category: INJURY_GROUP_LABELS[groupKey] ?? groupKey,
          subtitle: formatRange(injury.range),
          data: injury,
          group: groupKey,
        }),
      );
    }
  }

  if (db.adventurersAndLegends) {
    const legends = db.adventurersAndLegends;
    
    // Reference Guide
    if (legends.referenceGuide) {
      entries.push(
        makeEntry({
          id: "legends_reference_guide",
          name: "Reference Guide for Rolling Up an Adventurer",
          section: "legends",
          category: "Reference Guide",
          data: legends.referenceGuide,
        }),
      );
    }
    
    // Kin Table
    if (legends.kin?.table) {
      entries.push(
        makeEntry({
          id: "legends_kin_table",
          name: "Kin Table",
          section: "legends",
          category: "Kin",
          subtitle: `${legends.kin.table.length} entries`,
          data: { table: "kin", entries: legends.kin.table },
        }),
      );
    }
    
    // Profession Table
    if (legends.profession?.table) {
      entries.push(
        makeEntry({
          id: "legends_profession_table",
          name: "Profession Table",
          section: "legends",
          category: "Profession",
          subtitle: `${legends.profession.table.length} entries`,
          data: { table: "profession", entries: legends.profession.table },
        }),
      );
    }
    
    // Childhood Tables
    if (legends.childhood) {
      addChildhoodEntries(entries, legends.childhood);
    }

    // Profession Talents
    if (legends.professionTalents) {
      addProfessionTalentEntries(entries, legends.professionTalents);
    }

    // Formative Events
    if (legends.formativeEvents) {
      addFormativeEventEntries(entries, legends.formativeEvents);
    }
    
    // How Did You Meet?
    if (legends.howDidYouMeet) {
      addHowDidYouMeetEntries(entries, legends.howDidYouMeet);
    }
    
    // Legend Generator
    if (legends.legendGenerator) {
      addLegendGeneratorEntries(entries, legends.legendGenerator);
    }
    
    // Monster Generator
    if (legends.monsterGenerator) {
      addMonsterGeneratorEntries(entries, legends.monsterGenerator);
    }
  }

  console.log('adventurersAndLegends keys:', Object.keys(db.adventurersAndLegends || {}));
  console.log('referenceGuide exists?', !!db.adventurersAndLegends?.referenceGuide);

  indexRules(entries, db.rules);
  return entries;
}

export function searchEntries(entries, query) {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const terms = trimmed.split(/\s+/);
  const scored = [];

  for (const entry of entries) {
    let score = 0;
    const name = entry.name.toLowerCase();
    const category = entry.category.toLowerCase();

    for (const term of terms) {
      if (name === term) score += 100;
      else if (name.startsWith(term)) score += 50;
      else if (name.includes(term)) score += 30;
      else if (category.includes(term)) score += 15;
      else if (entry.searchText.includes(term)) score += 5;
    }

    if (score > 0) scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .map(({ entry }) => entry);
}

export { DISCIPLINE_LABELS, PROFESSION_LABELS, RULE_SECTION_LABELS };
