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
import FavoritesSidebar from "./components/FavoritesSidebar";
import { useFavorites } from "./hooks/useFavorites";
import { useFavoritesPanel } from "./hooks/useFavoritesPanel";
import { useIsMobile } from "./hooks/useIsMobile";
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
  const [mobileFavoritesOpen, setMobileFavoritesOpen] = useState(false);
  const { favoriteIds, isFavorite, toggleFavorite, removeFavorite } = useFavorites();
  const isMobile = useIsMobile();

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

  const favoriteEntries = useMemo(
    () => favoriteIds.map((id) => entryById.get(id)).filter(Boolean),
    [favoriteIds, entryById],
  );

  const [favoritesPanelOpen, setFavoritesPanelOpen] = useFavoritesPanel(
    favoriteIds.length,
  );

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
    setMobileFavoritesOpen(false);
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
  setMobileFavoritesOpen(false);

  const nav = findNavForEntry(entry);
  if (nav?.sectionId && nav?.groupId) {
    setSectionId(nav.sectionId);
    setGroupId(nav.groupId);
  }

  setSelectedId(entryId);
  
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const entryElement = document.querySelector('.entry-detail');
      if (entryElement) {
        entryElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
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
      setMobileFavoritesOpen(false);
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
    setMobileFavoritesOpen(false);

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

  function handleToggleFavorite(entryId) {
    const adding = !isFavorite(entryId);
    toggleFavorite(entryId);
  }

  function handleFavoritesToggle() {
    setMobileNavOpen(false);
    if (isMobile) {
      setMobileFavoritesOpen((current) => !current);
      return;
    }
    if (favoriteIds.length === 0) return;
    setFavoritesPanelOpen((current) => !current);
  }

  function handleCloseFavoritesPanel() {
    setFavoritesPanelOpen(false);
    setMobileFavoritesOpen(false);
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
        <p>Opening the handbook...</p>
      </div>
    );
  }

  const viewingLinkedEntry =
    browsing && selectedEntry && !visibleEntries.some((e) => e.id === selectedEntry.id);

  const showNavSidebar = !query.trim();
  const showFavoritesPanel = favoritesPanelOpen && favoriteIds.length > 0;
  const appBodyClass = [
    "app-body",
    showLanding ? "landing-layout" : "",
    !showNavSidebar ? "no-nav-sidebar" : "",
    showFavoritesPanel ? "favorites-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-top">
          <button
            type="button"
            className="burger-button"
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            onClick={() => {
              setMobileFavoritesOpen(false);
              setMobileNavOpen(true);
            }}
          >
            ☰
          </button>
          <button type="button" className="header-brand" onClick={goHome}>
            <div className="header-ornament">✦ ✦ ✦</div>
            <h1>Forbidden Lands</h1>
            <p className="site-tagline">Player&apos;s Compendium</p>
          </button>
          <button
            type="button"
            className={
              showFavoritesPanel || mobileFavoritesOpen
                ? "favorites-toggle-button active"
                : "favorites-toggle-button"
            }
            aria-label={
              showFavoritesPanel || mobileFavoritesOpen
                ? "Hide favorites"
                : "Show favorites"
            }
            aria-expanded={showFavoritesPanel || mobileFavoritesOpen}
            onClick={handleFavoritesToggle}
          >
            ★
            {favoriteEntries.length > 0 && (
              <span className="favorites-badge">{favoriteEntries.length}</span>
            )}
          </button>
        </div>
        <SearchBar
          query={query}
          onChange={handleSearchChange}
          resultCount={searchResults.length}
        />
      </header>

      <div className={appBodyClass}>
        {showNavSidebar && (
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
                    isFavorite={isFavorite(selectedEntry.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ) : (
                  <p className="empty-state">Select an entry to read.</p>
                )}
              </section>
            </div>
          )}
        </main>

        <FavoritesSidebar
          favorites={favoriteEntries}
          selectedId={selectedEntry?.id}
          desktopOpen={showFavoritesPanel}
          mobileOpen={mobileFavoritesOpen}
          onClose={handleCloseFavoritesPanel}
          onSelect={(entryId) => openEntry(entryId)}
          onRemove={removeFavorite}
        />
      </div>

      <footer className="site-footer">
        <span>{database.metadata?.game || "Forbidden Lands"}</span>
        <span>{database.metadata?.source || "Player's Handbook"}</span>
      </footer>
    </div>
  );
}
