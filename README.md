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
| `references.json` | Built id index, aliases, unresolved targets |
| `manifest.json` | File list for the app loader |

### Navigation features

- **References** — clickable links on entries that point to related rules, skills, talents, tables, etc.
- **History trail** — back button and breadcrumb trail of recently viewed entries (resets on refresh)
- **Mobile menu** — burger button opens a slide-out sidebar with collapsible sections

Then rebuild:

```bash
npm run build
```
