import { useEffect, useMemo, useState } from "react";
import { buildEntryMap, buildIndex, searchEntries } from "./data/buildIndex";
import { loadDatabase } from "./data/loadDatabase";
import { findNavForEntry } from "./data/navigation";
import { getEntryReferences } from "./data/references";
import { NAV_SECTIONS, getGroupEntries } from "./data/sections";
import Sidebar from "./components/Sidebar";
import SearchBar from "./components/SearchBar";
import EntryList from "./components/EntryList";
import EntryDetail from "./components/EntryDetail";
import HistoryBar from "./components/HistoryBar";
import LandingPage from "./components/LandingPage";
import "./index.css";

export default function App() {
  const [database, setDatabase] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [sectionId, setSectionId] = useState(null);
  const [groupId, setGroupId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [showLanding, setShowLanding] = useState(true);
  const [history, setHistory] = useState([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    loadDatabase()
      .then(setDatabase)
      .catch((err) => setError(err.message));
  }, []);

  const entries = useMemo(
    () => (database ? buildIndex(database) : []),
    [database],
  );

  const entryById = useMemo(() => buildEntryMap(entries), [entries]);

  const searchResults = useMemo(
    () => (query.trim() ? searchEntries(entries, query) : []),
    [entries, query],
  );

  const browsing = !query.trim() && !showLanding;
  const visibleEntries =
    browsing && sectionId && groupId
      ? getGroupEntries(entries, sectionId, groupId)
      : query.trim()
        ? searchResults
        : [];

  const selectedEntry = useMemo(() => {
    if (selectedId && entryById.has(selectedId)) {
      return entryById.get(selectedId);
    }
    if (showLanding || !browsing) return null;
    if (!visibleEntries.length) return null;
    return visibleEntries[0];
  }, [selectedId, entryById, visibleEntries, showLanding, browsing]);

  useEffect(() => {
    if (showLanding) return;

    if (browsing && visibleEntries.length) {
      setSelectedId((current) =>
        current && entryById.has(current) && visibleEntries.some((e) => e.id === current)
          ? current
          : visibleEntries[0].id,
      );
    } else if (!browsing && searchResults.length) {
      setSelectedId((current) =>
        current && entryById.has(current) && searchResults.some((e) => e.id === current)
          ? current
          : searchResults[0].id,
      );
    }
  }, [showLanding, browsing, visibleEntries, searchResults, entryById]);

  const resolvedReferences = useMemo(() => {
    if (!selectedEntry) return [];
    return getEntryReferences(selectedEntry, entryById);
  }, [selectedEntry, entryById]);

  const activeSection = NAV_SECTIONS.find((section) => section.id === sectionId);
  const activeGroup = activeSection?.groups.find((group) => group.id === groupId);

  function pushHistory(entry) {
    if (!entry) return;
    setHistory((current) => {
      if (current.length && current[current.length - 1].id === entry.id) {
        return current;
      }
      const next = [...current, { id: entry.id, name: entry.name }];
      return next.slice(-12);
    });
  }

  function goHome() {
    setShowLanding(true);
    setQuery("");
    setSectionId(null);
    setGroupId(null);
    setSelectedId(null);
    setHistory([]);
    setMobileNavOpen(false);
  }

  function leaveLanding() {
    setShowLanding(false);
  }

  function openEntry(entryId, { recordHistory = true } = {}) {
    const entry = entryById.get(entryId);
    if (!entry) return;

    leaveLanding();

    if (recordHistory && selectedEntry && selectedEntry.id !== entryId) {
      pushHistory(selectedEntry);
    }

    setQuery("");
    setMobileNavOpen(false);

    const nav = findNavForEntry(entry);
    if (nav?.sectionId && nav?.groupId) {
      setSectionId(nav.sectionId);
      setGroupId(nav.groupId);
    }

    setSelectedId(entryId);
  }

  function openReference(ref) {
    if (!ref.resolved) return;

    if (ref.resolved.kind === "entry") {
      openEntry(ref.resolved.entryId);
      return;
    }

    if (ref.resolved.kind === "group") {
      if (selectedEntry) pushHistory(selectedEntry);
      leaveLanding();
      setQuery("");
      setMobileNavOpen(false);
      setSectionId(ref.resolved.sectionId);
      setGroupId(ref.resolved.groupId);

      const groupEntries = getGroupEntries(
        entries,
        ref.resolved.sectionId,
        ref.resolved.groupId,
      );
      if (groupEntries.length) {
        setSelectedId(groupEntries[0].id);
      }
    }
  }

  function handleListSelect(entryId) {
    if (selectedEntry && selectedEntry.id !== entryId) {
      pushHistory(selectedEntry);
    }
    setSelectedId(entryId);
  }

  function handleNavigate(nextSectionId, nextGroupId) {
    if (selectedEntry) pushHistory(selectedEntry);
    leaveLanding();
    setQuery("");
    setSectionId(nextSectionId);
    setGroupId(nextGroupId);
    setMobileNavOpen(false);

    const groupEntries = getGroupEntries(entries, nextSectionId, nextGroupId);
    if (groupEntries.length) {
      setSelectedId(groupEntries[0].id);
    }
  }

  function handleBrowseFromLanding(nextSectionId, nextGroupId) {
    handleNavigate(nextSectionId, nextGroupId);
  }

  function handleSearchChange(value) {
    setQuery(value);
    if (value.trim()) {
      leaveLanding();
    }
  }

  function handleBack() {
    setHistory((current) => {
      if (!current.length) return current;
      const previous = current[current.length - 1];
      const entry = entryById.get(previous.id);

      if (entry) {
        const nav = findNavForEntry(entry);
        if (nav) {
          setSectionId(nav.sectionId);
          setGroupId(nav.groupId);
        }
        leaveLanding();
        setSelectedId(previous.id);
        setQuery("");
      }

      return current.slice(0, -1);
    });
  }

  function handleHistoryJump(index) {
    const target = history[index];
    if (!target) return;

    setHistory((current) => current.slice(0, index));
    openEntry(target.id, { recordHistory: false });
  }

  function handleSearchSelect(entryId) {
    openEntry(entryId);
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

  const viewingLinkedEntry =
    browsing && selectedEntry && !visibleEntries.some((e) => e.id === selectedEntry.id);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-top">
          <button
            type="button"
            className="burger-button"
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
          >
            ☰
          </button>
          <button type="button" className="header-brand" onClick={goHome}>
            <div className="header-ornament">✦ ✦ ✦</div>
            <h1>Forbidden Lands</h1>
            <p className="site-tagline">Player&apos;s Compendium</p>
          </button>
        </div>
        <SearchBar
          query={query}
          onChange={handleSearchChange}
          resultCount={searchResults.length}
        />
      </header>

      <div className={`app-body${showLanding ? " landing-layout" : ""}`}>
        {!query.trim() && (
          <Sidebar
            activeSection={sectionId}
            activeGroup={groupId}
            onNavigate={handleNavigate}
            mobileOpen={mobileNavOpen}
            onMobileClose={() => setMobileNavOpen(false)}
          />
        )}

        <main
          className={
            showLanding
              ? "main-panel landing-mode"
              : query.trim()
                ? "main-panel search-mode"
                : "main-panel"
          }
        >
          {!showLanding && (
            <HistoryBar
              history={history}
              onBack={handleBack}
              onJump={handleHistoryJump}
            />
          )}

          {!showLanding && (
            <div className="panel-heading">
              <h2>
                {query.trim()
                  ? "Search Results"
                  : `${activeSection?.label ?? "Browse"} — ${activeGroup?.label ?? ""}`}
              </h2>
              <p className="panel-count">{visibleEntries.length} entries</p>
            </div>
          )}

          {viewingLinkedEntry && (
            <p className="linked-entry-note">
              Viewing linked entry outside the current list.
            </p>
          )}

          {showLanding ? (
            <LandingPage
              metadata={database.metadata}
              entryCount={entries.length}
              onBrowse={handleBrowseFromLanding}
            />
          ) : (
            <div className="content-grid">
              <section className="list-panel">
                <EntryList
                  entries={visibleEntries}
                  selectedId={selectedEntry?.id}
                  onSelect={query.trim() ? handleSearchSelect : handleListSelect}
                />
              </section>

              <section className="detail-panel">
                {selectedEntry ? (
                  <EntryDetail
                    entry={selectedEntry}
                    references={resolvedReferences}
                    onOpenReference={openReference}
                  />
                ) : (
                  <p className="empty-state">Select an entry to read.</p>
                )}
              </section>
            </div>
          )}
        </main>
      </div>

      <footer className="site-footer">
        <span>{database.metadata?.game || "Forbidden Lands"}</span>
        <span>{database.metadata?.source || "Player's Handbook"}</span>
      </footer>
    </div>
  );
}
