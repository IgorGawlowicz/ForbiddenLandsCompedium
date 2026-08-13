export default function SearchBar({ query, onChange, resultCount }) {
  return (
    <div className="search-wrap">
      <label htmlFor="compendium-search" className="search-label">
        Search the compendium
      </label>
      <input
        id="compendium-search"
        type="search"
        className="search-input"
        placeholder="Spells, weapons, talents, kin..."
        value={query}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
      {query.trim() && (
        <p className="search-meta">{resultCount} result{resultCount === 1 ? "" : "s"}</p>
      )}
    </div>
  );
}
