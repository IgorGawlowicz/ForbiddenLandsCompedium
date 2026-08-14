import { NAV_SECTIONS } from "../data/sections";

const HIGHLIGHTS = [
  {
    sectionId: "characters",
    groupId: "kin",
    title: "Kin & Professions",
    blurb: "Ancestries, classes, and the skills that define your adventurer.",
  },
  {
    sectionId: "rules",
    groupId: "coreMechanics",
    title: "Core Rules",
    blurb: "Dice, pushes, willpower, and the foundations of play.",
  },
  {
    sectionId: "combat",
    groupId: "melee",
    title: "Combat",
    blurb: "Weapons, armor, actions, and the heat of battle.",
  },
  {
    sectionId: "magic",
    groupId: "general-spell",
    title: "Magic",
    blurb: "Spells, disciplines, and the peril of mishaps.",
  },
];

export default function LandingPage({ metadata, entryCount, onBrowse }) {
  return (
    <div className="landing-page">
      <div className="landing-hero">
        <p className="landing-eyebrow">Player&apos;s Handbook Reference</p>
        <h2 className="landing-title">{metadata?.game ?? "Forbidden Lands"}</h2>
        <p className="landing-lead">
          A searchable compendium of rules, characters, talents, gear, and tables
          drawn from the Forbidden Lands Player&apos;s Handbook - built for quick
          lookup at the table.
        </p>
      </div>

      <div className="landing-stats">
        <div className="landing-stat">
          <span className="landing-stat-value">{entryCount.toLocaleString()}</span>
          <span className="landing-stat-label">Entries indexed</span>
        </div>
        <div className="landing-stat">
          <span className="landing-stat-value">{NAV_SECTIONS.length}</span>
          <span className="landing-stat-label">Sections</span>
        </div>
        <div className="landing-stat">
          <span className="landing-stat-value">{metadata?.source ?? "Handbook"}</span>
          <span className="landing-stat-label">Source</span>
        </div>
      </div>

      <section className="landing-section">
        <h3>Start here</h3>
        <div className="landing-cards">
          {HIGHLIGHTS.map((item) => (
            <button
              key={`${item.sectionId}-${item.groupId}`}
              type="button"
              className="landing-card"
              onClick={() => onBrowse(item.sectionId, item.groupId)}
            >
              <span className="landing-card-title">{item.title}</span>
              <span className="landing-card-blurb">{item.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <p className="landing-footnote">
        Use the search bar above to find anything - kin, spells, weapons, mishap
        tables, critical injuries, and more. Follow cross-references to jump between
        related entries.
      </p>
    </div>
  );
}
