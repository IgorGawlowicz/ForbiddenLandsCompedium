import { useEffect, useMemo, useState } from "react";
import { buildIndex, searchEntries } from "./data/buildIndex";
import { loadDatabase } from "./data/loadDatabase";
import { NAV_SECTIONS, getGroupEntries } from "./data/sections";
import Sidebar from "./components/Sidebar";
import SearchBar from "./components/SearchBar";
import EntryList from "./components/EntryList";
import EntryDetail from "./components/EntryDetail";
import "./index.css";

function getDefaultNav() {
  const section = NAV_SECTIONS.find((s) => s.id === "rules") ?? NAV_SECTIONS[0];
  return { sectionId: section.id, groupId: section.groups[0].id };
}

export default function App() {
  const [database, setDatabase] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [{ sectionId, groupId }, setNav] = useState(getDefaultNav);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    loadDatabase()
      .then(setDatabase)
      .catch((err) => setError(err.message));
  }, []);

  const entries = useMemo(
    () => (database ? buildIndex(database) : []),
    [database],
  );

  const searchResults = useMemo(
    () => (query.trim() ? searchEntries(entries, query) : []),
    [entries, query],
  );

  const browsing = !query.trim();
  const visibleEntries = browsing
    ? getGroupEntries(entries, sectionId, groupId)
    : searchResults;

  const selectedEntry = useMemo(() => {
    if (!visibleEntries.length) return null;
    return visibleEntries.find((entry) => entry.id === selectedId) || visibleEntries[0];
  }, [visibleEntries, selectedId]);

  useEffect(() => {
    if (visibleEntries.length) {
      setSelectedId((current) =>
        visibleEntries.some((entry) => entry.id === current)
          ? current
          : visibleEntries[0].id,
      );
    } else {
      setSelectedId(null);
    }
  }, [visibleEntries]);

  const activeSection = NAV_SECTIONS.find((section) => section.id === sectionId);
  const activeGroup = activeSection?.groups.find((group) => group.id === groupId);

  function handleNavigate(nextSectionId, nextGroupId) {
    setQuery("");
    setNav({ sectionId: nextSectionId, groupId: nextGroupId });
  }

  if (error) {
    return (
      <div className="app-shell error-shell">
        <p>Failed to load compendium data: {error}</p>
      </div>
    );
  }

  if (!database) {
    return (
      <div className="app-shell loading-shell">
        <p>Opening the grimoire...</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-ornament">✦ ✦ ✦</div>
        <h1>Forbidden Lands</h1>
        <p className="site-tagline">Player&apos;s Compendium</p>
        <SearchBar
          query={query}
          onChange={setQuery}
          resultCount={searchResults.length}
        />
      </header>

      <div className="app-body">
        {browsing && (
          <Sidebar
            activeSection={sectionId}
            activeGroup={groupId}
            onNavigate={handleNavigate}
          />
        )}

        <main className={browsing ? "main-panel" : "main-panel search-mode"}>
          <div className="panel-heading">
            <h2>
              {browsing
                ? `${activeSection?.label} — ${activeGroup?.label}`
                : "Search Results"}
            </h2>
            <p className="panel-count">{visibleEntries.length} entries</p>
          </div>

          <div className="content-grid">
            <section className="list-panel">
              <EntryList
                entries={visibleEntries}
                selectedId={selectedEntry?.id}
                onSelect={setSelectedId}
              />
            </section>

            <section className="detail-panel">
              {selectedEntry ? (
                <EntryDetail entry={selectedEntry} />
              ) : (
                <p className="empty-state">Select an entry to read.</p>
              )}
            </section>
          </div>
        </main>
      </div>

      <footer className="site-footer">
        <span>{database.metadata?.game || "Forbidden Lands"}</span>
        <span>{database.metadata?.source || "Player's Handbook"}</span>
      </footer>
    </div>
  );
}
