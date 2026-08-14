import { useEffect, useState } from "react";
import { NAV_SECTIONS } from "../data/sections";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 960px)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 960px)");
    const onChange = (event) => setIsMobile(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export default function Sidebar({
  activeSection,
  activeGroup,
  onNavigate,
  mobileOpen,
  onMobileClose,
}) {
  const isMobile = useIsMobile();
  const [expandedSections, setExpandedSections] = useState(
    () => new Set(NAV_SECTIONS.map((section) => section.id)),
  );

  function toggleSection(sectionId) {
    if (!isMobile) return;
    setExpandedSections((current) => {
      const next = new Set(current);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  }

  useEffect(() => {
    if (!isMobile || !mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobile, mobileOpen]);

  useEffect(() => {
    if (isMobile && activeSection) {
      setExpandedSections(new Set([activeSection]));
    }
  }, [isMobile, activeSection, mobileOpen]);

  function handleNavigate(sectionId, groupId) {
    onNavigate(sectionId, groupId);
    onMobileClose?.();
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={onMobileClose}
        />
      )}

      <nav
        className={
          mobileOpen
            ? "sidebar sidebar-open"
            : isMobile
              ? "sidebar sidebar-mobile-hidden"
              : "sidebar"
        }
        aria-label="Compendium sections"
        aria-hidden={isMobile && !mobileOpen}
      >
        <div className="sidebar-header">
          <p className="sidebar-title">Contents</p>
          <button
            type="button"
            className="sidebar-close"
            aria-label="Close menu"
            onClick={onMobileClose}
          >
            ×
          </button>
        </div>

        <ul className="sidebar-list">
          {NAV_SECTIONS.map((section) => {
            const isExpanded =
              !isMobile || expandedSections.has(section.id) || section.id === activeSection;

            return (
              <li key={section.id} className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-toggle"
                  aria-expanded={isExpanded}
                  onClick={() => isMobile && toggleSection(section.id)}
                >
                  <span>{section.label}</span>
                  <span className="sidebar-chevron">{isExpanded ? "▾" : "▸"}</span>
                </button>

                {isExpanded && (
                  <ul className="sidebar-groups">
                    {section.groups.map((group) => {
                      const isActive =
                        activeSection === section.id && activeGroup === group.id;

                      return (
                        <li key={group.id}>
                          <button
                            type="button"
                            className={isActive ? "nav-link active" : "nav-link"}
                            onClick={() => handleNavigate(section.id, group.id)}
                          >
                            {group.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
