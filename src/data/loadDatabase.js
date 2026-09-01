const DATA_BASE = `${import.meta.env.BASE_URL}data`;

export async function loadDatabase() {
  const manifestRes = await fetch(`${DATA_BASE}/manifest.json`);
  if (!manifestRes.ok) {
    throw new Error(`Failed to load manifest (${manifestRes.status})`);
  }

  const manifest = await manifestRes.json();
  const parts = {};

  console.log('Manifest files:', manifest.files); // Log what's being loaded

  await Promise.all(
    manifest.files.map(async (file) => {
      const response = await fetch(`${DATA_BASE}/${file}`);
      if (!response.ok) {
        throw new Error(`Failed to load ${file} (${response.status})`);
      }
      const key = file.replace(/\.json$/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const data = await response.json();
      
      // Log references file specifically
      //if (file === 'references.json') {
      //  console.log('Loaded references.json:', data);
      //  console.log('References index count:', Object.keys(data.index?.byId || {}).length);
      // }
      
      parts[key] = data;
    }),
  );

  // Log the final structure
  //console.log('Final parts keys:', Object.keys(parts));
  //console.log('References in parts:', parts.references ? 'Yes' : 'No');
  console.log('parts.adventurersAndLegends:', parts.adventurersAndLegends);
  return {
    metadata: parts.metadata ?? {},
    references: parts.references ?? { index: { byId: {}, byType: {}, aliases: {} }, unresolved: [] },
    characters: parts.characters ?? { kins: [], professions: [], skills: [] },
    talents: parts.talents ?? { kinTalents: [], professionTalents: {}, generalTalents: [] },
    combat: parts.combat ?? { weapons: { melee: [], ranged: [] }, armor: [], shields: [], conditions: [] },
    magic: parts.magic ?? { magicMishaps: [], generalSpells: [], disciplines: {} },
    exploration: parts.exploration ?? {},
    gear: parts.gear ?? {},
    stronghold: parts.stronghold ?? { functions: [], hirelings: [] },
    criticalInjuries: parts.criticalInjuries ?? {},
    rules: parts.rules ?? {},
    adventurersAndLegends: parts.adventurersAndLegends?.adventurersAndLegends ?? {},
  };
}
