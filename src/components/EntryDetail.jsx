function Field({ label, value }) {
  if (value == null || value === "" || (Array.isArray(value) && value.length === 0)) {
    return null;
  }

  return (
    <div className="field">
      <dt>{label}</dt>
      <dd>{Array.isArray(value) ? value.join(", ") : String(value)}</dd>
    </div>
  );
}

function StringList({ label, items }) {
  if (!items?.length) return null;

  return (
    <div className="field">
      <dt>{label}</dt>
      <dd>
        <ul className="plain-list">
          {items.map((item, index) => (
            <li key={`${label}-${index}`}>{item}</li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

function RankList({ ranks }) {
  if (!ranks?.length) return null;

  return (
    <div className="field">
      <dt>Ranks</dt>
      <dd>
        <ol className="rank-list">
          {ranks.map((rank) => (
            <li key={rank.rank}>
              <strong>Rank {rank.rank}:</strong> {rank.effect}
            </li>
          ))}
        </ol>
      </dd>
    </div>
  );
}
function formatAttributes(attributes) {
  if (!attributes) return null;
  return Object.entries(attributes)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" · ");
}

function formatSkills(skills) {
  if (!skills) return null;
  return Object.entries(skills)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" · ");
}

function RuleList({ label, rules }) {
  if (!rules?.length) return null;

  return (
    <div className="field">
      <dt>{label}</dt>
      <dd>
        <ul className="plain-list">
          {rules.map((rule) => (
            <li key={rule.id ?? rule.description}>
              {rule.name && <strong>{rule.name}: </strong>}
              {rule.description}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

function DataTable({ columns, rows }) {
  if (!rows?.length) return null;

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? index}>
              {columns.map((col) => (
                <td key={col.key}>{row[col.key] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function formatText(text) {
  if (!text) return text;
  let formatted = text.replace(/_/g, ' ');
  
  formatted = formatted.replace(/^talent\s+/i, '');
  
  const exceptions = ['of', 'the', 'and', 'for', 'with', 'on', 'at', 'from', 'by', 'in', 'to'];
  const words = formatted.split(' ');
  
  const capitalized = words.map((word, index) => {
    if (index === 0) {
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }
    
    if (exceptions.includes(word.toLowerCase())) {
      return word.toLowerCase();
    }
    
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
  
  return capitalized.join(' ');
}

function formatTextArray(items) {
  if (!items) return items;
  return items.map(item => formatText(item));
}

function LightDarknessTable({ data }) {
  const seasons = Object.keys(data.table ?? {});
  const quarters = ["Morning", "Daytime", "Evening", "Nighttime"];

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Season</th>
            {quarters.map((q) => (
              <th key={q}>{q}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {seasons.map((season) => (
            <tr key={season}>
              <td>{season.charAt(0).toUpperCase() + season.slice(1)}</td>
              {quarters.map((q) => (
                <td key={q}>{data.table[season]?.[q] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import ReferenceLinks from "./ReferenceLinks";

function formatRange(range) {
  if (range == null) return "";
  if (Array.isArray(range)) {
    if (range.length === 1) return String(range[0]);
    if (range.length === 2) return `${range[0]}–${range[1]}`;
    return range.join(", ");
  }
  return String(range);
}

function MishapFields({ data }) {
  return (
    <>
      <Field label="Roll" value={formatRange(data.range)} />
      {data.mishap && <Field label="Mishap" value={data.mishap} />}
      <Field label="Effect" value={data.effect} />
    </>
  );
}

function RuleFields({ data }) {
  return (
    <>
      <Field label="Description" value={data.description} />
      <RuleList label="Details" rules={data.rules} />
      {Array.isArray(data.rangeCategories) && (
        <DataTable
          columns={[
            { key: "name", label: "Range" },
            { key: "description", label: "Description" },
          ]}
          rows={data.rangeCategories}
        />
      )}
      {Array.isArray(data.rangeModifiers) && (
        <DataTable
          columns={[
            { key: "range", label: "Range" },
            { key: "modifier", label: "Modifier" },
          ]}
          rows={data.rangeModifiers}
        />
      )}
      {Array.isArray(data.zoneFeatures) && (
        <DataTable
          columns={[
            { key: "name", label: "Feature" },
            { key: "effect", label: "Effect" },
          ]}
          rows={data.zoneFeatures}
        />
      )}
      {Array.isArray(data.borders) && (
        <DataTable
          columns={[
            { key: "name", label: "Border" },
            { key: "effect", label: "Effect" },
          ]}
          rows={data.borders}
        />
      )}
      {Array.isArray(data.damageTypes) && (
        <DataTable
          columns={[
            { key: "name", label: "Attribute" },
            { key: "description", label: "Description" },
          ]}
          rows={data.damageTypes}
        />
      )}
      {data.armor?.rules && <RuleList label="Armor Rules" rules={data.armor.rules} />}
      {Array.isArray(data.broken?.effects) && (
        <DataTable
          columns={[
            { key: "attribute", label: "Attribute" },
            { key: "effect", label: "Effect" },
          ]}
          rows={data.broken.effects}
        />
      )}
      {data.coupDeGrace && (
        <>
          <Field label="Coup de Grace" value={data.coupDeGrace.description} />
          <Field label="Exception" value={data.coupDeGrace.exception} />
        </>
      )}
      {Array.isArray(data.types) && (
        <DataTable
          columns={[
            { key: "name", label: "Type" },
            { key: "fullEffect", label: "Full Effect" },
            { key: "limitedEffect", label: "Limited Effect" },
          ]}
          rows={data.types}
        />
      )}
      {Array.isArray(data.questions) && <StringList label="XP Questions" items={data.questions} />}
      {data.spending && (
        <>
          <Field label="Skills" value={data.spending.skills?.description} />
          <Field label="New Skill" value={data.spending.skills?.newSkill} />
          <Field label="Talents" value={data.spending.talents?.description} />
          <Field label="New Talent" value={data.spending.talents?.newTalent} />
          <Field label="Magic" value={data.spending.magic?.description} />
        </>
      )}
      {Array.isArray(data.principles) && <StringList label="Principles" items={data.principles} />}
      <Field label="Exception" value={data.exception} />
      {data.parentId && <Field label="Rule Detail" value={data.description} />}
    </>
  );
}

export default function EntryDetail({
  entry,
  references,
  onOpenReference,
  isFavorite,
  onToggleFavorite,
}) {
  const { category, data } = entry;

  const isMishap = category.includes("Mishap");
  const isRule = entry.section === "rules";
  const isInjury = entry.section === "injuries";
  const isAction = category === "Slow Action" || category === "Fast Action";

  return (
    <article className="entry-detail">
      <header className="entry-header">
        <div className="entry-header-top">
          <div>
            <p className="entry-category">{category}</p>
            <h2>{entry.name}</h2>
            {entry.subtitle && <p className="entry-subtitle">{entry.subtitle}</p>}
          </div>
          <button
            type="button"
            className={isFavorite ? "favorite-toggle active" : "favorite-toggle"}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite?.(entry.id)}
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>
      </header>

      <dl className="entry-fields">
        {isMishap && <MishapFields data={data} />}

        {isRule && !isAction && <RuleFields data={data} />}

        {isAction && (
          <>
            <Field label="Skill" value={data.skill} />
            <Field label="Prerequisite" value={data.prerequisite} />
            {data.reactive && <Field label="Reactive" value="Yes" />}
          </>
        )}

        {entry.id === "exploration_light_darkness" && (
          <>
            <Field label="Description" value={data.description} />
            <LightDarknessTable data={data} />
          </>
        )}

        {category === "Kin" && (
          <>
            <Field label="Description" value={data.description} />
            <Field label="Key Attribute" value={data.keyAttribute} />
            <Field label="Kin Talent" value={data.kinTalent} />
            <StringList label="Typical Professions" items={data.typicalProfessions} />
            <StringList label="Female Names" items={data.typicalFemaleNames} />
            <StringList label="Male Names" items={data.typicalMaleNames} />
            {data.ageRanges && (
              <Field
                label="Age Ranges"
                value={`Young ${data.ageRanges.young}, Adult ${data.ageRanges.adult}, Old ${data.ageRanges.old}`}
              />
            )}
          </>
        )}

        {category === "Profession" && (
          <>
            <Field label="Description" value={data.description} />
            <Field label="Key Attribute" value={data.keyAttribute} />
            <StringList label="Skills" items={formatTextArray(data.skills)} />
            <StringList label="Nicknames" items={formatTextArray(data.typicalNicknames)} />
            <StringList label="Pride Options" items={formatTextArray(data.prideOptions)} />
            <StringList label="Dark Secret Options" items={formatTextArray(data.darkSecretOptions)} />
            <Field label="Starting Gear" value={data.gear} />
            {data.resourceDice && (
              <Field
                label="Resource Dice"
                value={Object.entries(data.resourceDice)
                  .map(([key, val]) => `${formatText(key)}: ${val}`)
                  .join(" · ")}
              />
            )}
            <StringList label="Talent Paths" items={formatTextArray(data.talentOptions)} />
          </>
        )}

        {category === "Experience" && (
          <>
            {data.example && <Field label="Example" value={data.example} />}
            {data.new && <Field label="New" value={data.new} />}
            {data.requirement && <Field label="Requirement" value={data.requirement} />}
            {data.restriction && <Field label="Restrictions" value={data.restriction} />}
            {data.cost && <Field label="Cost" value={data.cost} />}
          </>
        )}

        {category === "Skill" && (
          <>
            <Field label="Attribute" value={data.attribute} />
            <Field label="Description" value={data.description} />
          </>
        )}

        {category === "Kin Talent" && (
          <>
            <Field label="Kin" value={data.kin} />
            <Field label="Description" value={data.description} />
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {(category === "Profession Talent" || category === "General Talent") && (
          <>
            {data.profession && <Field label="Profession" value={data.profession} />}
            <Field label="Description" value={data.description} />
            <RankList ranks={data.ranks} />
          </>
        )}

        {(category === "Melee Weapon" || category === "Ranged Weapon") && (
          <>
            {data.combatStats && (
              <>
                <Field label="Grip" value={data.combatStats.grip} />
                <Field label="Bonus" value={data.combatStats.bonus != null ? `+${data.combatStats.bonus}` : null} />
                <Field label="Damage" value={data.combatStats.damage} />
                <Field label="Range" value={data.combatStats.range} />
                <StringList label="Features" items={data.combatStats.features} />
              </>
            )}
            <Field label="Price" value={data.price} />
            <Field label="Supply" value={data.supply} />
            <Field label="Weight" value={data.weight} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Time" value={data.time} />
            <Field label="Talent" value={data.talent} />
            <Field label="Tools" value={data.tools} />
            <Field label="Effect" value={data.effect} />
            
            <StringList label="Features" items={data.features} />
          </>
        )}

        {category === "Armor" && (
          <>
            {data.combatStats && (
              <>
                <Field label="Armor Type" value={data.combatStats.armorType} />
                <Field label="Bonus" value={data.combatStats.bonus != null ? `+${data.combatStats.bonus}` : null} />
                <Field label="Armor Rating" value={data.combatStats.armorRating != null ? `+${data.combatStats.armorRating}` : null} />
                <Field label="Body Part" value={data.combatStats.bodyPart} />
                <Field label="Damage" value={data.combatStats.damage} />
                <Field label="Range" value={data.combatStats.range} />
                <StringList label="Features" items={data.combatStats.features} />
              </>
            )}
            <Field label="Price" value={data.price} />
            <Field label="Supply" value={data.supply} />
            <Field label="Weight" value={data.weight} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Time" value={data.time} />
            <Field label="Talent" value={data.talent} />
            <Field label="Tools" value={data.tools} />
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {category === "Shield" && (
          <>
            <Field label="Bonus" value={data.bonus != null ? `+${data.bonus}` : null} />
            <Field label="Damage" value={data.damage} />
            <Field label="Range" value={data.range} />
            <Field label="Cost" value={data.cost != null ? `${data.cost} silver` : null} />
            <StringList label="Features" items={data.features} />
          </>
        )}

        {category === "Transport" && (
          <>
            <Field label="Name" value={data.name} />
            <Field label="Price" value={data.price != null ? `${data.price} silver` : null} />
            <Field label="Supply" value={data.supply} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Time" value={data.time} />
            <Field label="Talent" value={data.talent} />
            <Field label="Tools" value={data.tools} />
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {category === "Tools" && (
          <>
            <Field label="Name" value={data.name} />
            <Field label="Price" value={data.price != null ? `${data.price} silver` : null} />
            <Field label="Supply" value={data.supply} />
            <Field label="Weight" value={data.weight} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Time" value={data.time} />
            <Field label="Talent" value={data.talent} />
            <Field label="Tools" value={data.tools} />
          </>
        )}

        {category === "Raw Materials" && (
          <>
            <Field label="Name" value={data.name} />
            <Field label="Price" value={data.price != null ? `${data.price} silver` : null} />
            <Field label="Shelf Life" value={data.shelfLife} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Talent" value={data.talent} />
            <Field label="Comment" value={data.comment} />
          </>
        )}

        {category === "Animals" || category === "Services" && (
          <>
            <Field label="Name" value={data.name} />
            <Field label="Price" value={data.price != null ? `${data.price} silver` : null} />
            <Field label="Supply" value={data.supply} />
            <Field label="Comment" value={data.comment} />
          </>
        )}



        {category === "Condition" && <StringList label="Effects" items={data.effects} />}

        {category.endsWith("Spell") && (
          <>
            <Field label="Rank" value={data.rank} />
            <Field label="Range" value={data.range} />
            <Field label="Duration" value={data.duration} />
            <Field label="Ingredient" value={data.ingredient} />
            {data.isPowerWord && <Field label="Power Word" value="Yes" />}
            {data.isRitual && <Field label="Ritual" value="Yes" />}
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {category === "Terrain" && (
          <>
            <Field label="Movement" value={data.movement} />
            <Field label="Forage Modifier" value={data.forage} />
            <Field label="Hunt Modifier" value={data.hunt} />
          </>
        )}

        {entry.id === "exploration_hiking" && (
          <>
            <Field label="Open Terrain (Foot)" value={data.openTerrain?.foot} />
            <Field label="Open Terrain (Horseback)" value={data.openTerrain?.horseback} />
            <Field label="Difficult Terrain (Foot)" value={data.difficultTerrain?.foot} />
            <Field label="Difficult Terrain (Horseback)" value={data.difficultTerrain?.horseback} />
          </>
        )}

        {category === "Hunting Table" && (
          <>
            <Field label="Difficulty" value={data.difficulty} />
            <Field label="Requirement" value={data.requirement} />
            <Field label="Meat" value={data.meat} />
            <Field label="Pelts" value={data.pelts} />
            <Field label="Special" value={data.special} />
          </>
        )}

        {(category === "Trade Good") && (
          <>
            <Field label="Price" value={data.price} />
            <Field label="Supply" value={data.supply} />
            <Field label="Weight" value={data.weight} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Time" value={data.time} />
            <Field label="Talent" value={data.talent} />
            <Field label="Tools" value={data.tools} />
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {category === "Stronghold Function" && (
          <>
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Tools" value={data.tools} />
            <Field label="Time" value={data.time} />
            <Field label="Requirement" value={data.requirement} />
            <Field label="Reputation" value={data.reputation} />
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {category === "Buildings" && (
          <>
            <Field label="Name" value={data.name} />
            <Field label="Price" value={data.price != null ? `${data.price} silver` : null} />
            <Field label="Raw Materials" value={data.rawMaterials} />
            <Field label="Time" value={data.time} />
            <Field label="Talent" value={data.talent} />
            <Field label="Tools" value={data.tools} />
          </>
        )}

        {category === "Hireling" && (
          <>
            <Field label="Salary" value={data.salary} />
            <Field label="Supply" value={data.supply} />
            <Field label="Effect" value={data.effect} />
          </>
        )}

        {isInjury && (
          <>
            <Field label="Roll" value={formatRange(data.range)} />
            <Field label="Lethal" value={data.lethal} />
            <Field label="Time Limit" value={data.timeLimit} />
            <Field label="Effects" value={data.effects} />
            <Field label="Healing Time" value={data.healingTime} />
          </>
        )}
        {category === "Reference Guide" && (
          <>
            <Field label="Description" value={data.description} />
            <StringList label="Steps" items={data.steps?.map(s => `Step ${s.step}: ${s.description}${s.details ? ' - ' + s.details : ''}`)} />
          </>
        )}

        {category === "Childhood" && data.entries && (
          <>
            <Field label="Kin" value={data.kin} />
            <DataTable
              columns={[
                { key: "roll", label: "Roll" },
                { key: "name", label: "Name" },
                { key: "description", label: "Description" },
                { key: "attributes", label: "Attributes" },
                { key: "skills", label: "Skills" },
              ]}
              rows={data.entries.map(e => ({
                ...e,
                attributes: Object.entries(e.attributes || {}).map(([k,v]) => `${k}: ${v}`).join(", "),
                skills: Object.entries(e.skills || {}).map(([k,v]) => `${k}: ${v}`).join(", "),
              }))}
            />
          </>
        )}

        {category === "Formative Event" && data.entries && (
          <>
            <Field label="Profession" value={data.profession} />
            <DataTable
              columns={[
                { key: "roll", label: "Roll" },
                { key: "name", label: "Name" },
                { key: "description", label: "Description" },
                { key: "skills", label: "Skills" },
                { key: "talent", label: "Talent" },
                { key: "gear", label: "Gear" },
              ]}
              rows={data.entries.map(e => ({
                ...e,
                skills: Object.entries(e.skills || {}).map(([k,v]) => `${k}: ${v}`).join(", "),
              }))}
            />
          </>
        )}

        {category === "How Did You Meet?" && (
          <>
            <Field label="Roll" value={data.range} />
            <Field label="Description" value={data.description} />
          </>
        )}

        {category === "Legend Generator" && data.entries && (
          <DataTable
            columns={[
              { key: "range", label: "Roll" },
              ...Object.keys(data.entries[0] || {})
                .filter(key => key !== "range")
                .map(key => ({ key, label: key.charAt(0).toUpperCase() + key.slice(1) }))
            ]}
            rows={data.entries}
          />
        )}

      {category === "Monster Generator" && data.entries && (
        <DataTable
          columns={(() => {
            const firstRow = data.entries[0] || {};
            const columns = [];
            
            if (firstRow.hasOwnProperty('range')) {
              columns.push({ key: "range", label: "Roll" });
            }
            
            if (firstRow.hasOwnProperty('attack_range')) {
              columns.push({ key: "attack_range", label: "Range" });
            }
            
            const excludedKeys = new Set(['range', 'attack_range']);
            for (const key of Object.keys(firstRow)) {
              if (!excludedKeys.has(key)) {
                columns.push({ 
                  key, 
                  label: key.charAt(0).toUpperCase() + key.replace(/([A-Z])/g, " $1").trim() 
                });
              }
            }
            
            return columns;
          })()}
          rows={data.entries}
        />
      )}

        {entry.id === "legends_kin_table" && data.entries && (
          <DataTable
            columns={[
              { key: "range", label: "Roll" },
              { key: "kin", label: "Kin" }
            ]}
            rows={data.entries}
          />
        )}

        {entry.id === "legends_profession_table" && data.entries && (
          <DataTable
            columns={[
              { key: "range", label: "Roll" },
              { key: "profession", label: "Profession" }
            ]}
            rows={data.entries}
          />
        )}

        {category === "Profession Talent" && data.entries && (
          <>
            <Field label="Profession" value={data.profession} />
            <DataTable
              columns={[
                { key: "roll", label: "Roll" },
                { key: "talent", label: "Talent" },
              ]}
              rows={data.entries}
            />
          </>
        )}

        <ReferenceLinks references={references} onOpenReference={onOpenReference} />
      </dl>
    </article>
  );
}
