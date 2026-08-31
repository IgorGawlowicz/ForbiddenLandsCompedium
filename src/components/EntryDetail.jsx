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

export default function EntryDetail({ entry, references, onOpenReference }) {
  const { category, data } = entry;

  const isMishap = category.includes("Mishap");
  const isRule = entry.section === "rules";
  const isInjury = entry.section === "injuries";
  const isAction = category === "Slow Action" || category === "Fast Action";

  return (
    <article className="entry-detail">
      <header className="entry-header">
        <p className="entry-category">{category}</p>
        <h2>{entry.name}</h2>
        {entry.subtitle && <p className="entry-subtitle">{entry.subtitle}</p>}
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
            <StringList label="Skills" items={data.skills} />
            <StringList label="Nicknames" items={data.typicalNicknames} />
            <StringList label="Pride Options" items={data.prideOptions} />
            <StringList label="Dark Secret Options" items={data.darkSecretOptions} />
            <Field label="Starting Gear" value={data.gear} />
            {data.resourceDice && (
              <Field
                label="Resource Dice"
                value={Object.entries(data.resourceDice)
                  .map(([key, val]) => `${key}: ${val}`)
                  .join(" · ")}
              />
            )}
            <StringList label="Talent Paths" items={data.talentOptions} />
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

        <ReferenceLinks references={references} onOpenReference={onOpenReference} />
      </dl>
    </article>
  );
}
