# Forbidden Lands Compendium

Static React reference site built from split JSON data files.

## Run locally

```bash
cd compendium
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to any static host.

## Update data

After editing the root `database.json`, regenerate the split files:

```bash
npm run split-data
```

This writes topic files into `public/data/`:

| File | Contents |
|------|----------|
| `metadata.json` | Game info |
| `characters.json` | Kin, professions, skills |
| `talents.json` | Kin, profession, and general talents |
| `combat.json` | Weapons, armor, shields, conditions |
| `magic.json` | Spells, disciplines, magic mishaps |
| `exploration.json` | Terrain, hiking, mishap tables |
| `gear.json` | Trade goods and craftable items |
| `stronghold.json` | Functions and hirelings |
| `critical-injuries.json` | Injury tables |
| `rules.json` | Core, combat, travel, magic, and gameplay rules |
| `manifest.json` | File list for the app loader |

Then rebuild:

```bash
npm run build
```
