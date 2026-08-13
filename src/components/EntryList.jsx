export default function EntryList({ entries, selectedId, onSelect }) {
  if (!entries.length) {
    return <p className="empty-state">Nothing found in this section.</p>;
  }

  return (
    <ul className="entry-list">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button
            type="button"
            className={entry.id === selectedId ? "entry-card active" : "entry-card"}
            onClick={() => onSelect(entry.id)}
          >
            <span className="entry-card-name">{entry.name}</span>
            <span className="entry-card-meta">
              {entry.subtitle || entry.category}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
