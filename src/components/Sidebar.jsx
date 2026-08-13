import { NAV_SECTIONS } from "../data/sections";

export default function Sidebar({ activeSection, activeGroup, onNavigate }) {
  return (
    <nav className="sidebar" aria-label="Compendium sections">
      <p className="sidebar-title">Contents</p>
      <ul className="sidebar-list">
        {NAV_SECTIONS.map((section) => (
          <li key={section.id} className="sidebar-section">
            <span className="sidebar-section-label">{section.label}</span>
            <ul>
              {section.groups.map((group) => {
                const isActive =
                  activeSection === section.id && activeGroup === group.id;

                return (
                  <li key={group.id}>
                    <button
                      type="button"
                      className={isActive ? "nav-link active" : "nav-link"}
                      onClick={() => onNavigate(section.id, group.id)}
                    >
                      {group.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}
