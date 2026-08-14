export default function HistoryBar({ history, onBack, onJump }) {
  if (!history.length) return null;

  return (
    <nav className="history-bar" aria-label="Recently viewed">
      <button type="button" className="history-back" onClick={onBack}>
        ← Back
      </button>
      <ol className="history-trail">
        {history.map((item, index) => (
          <li key={`${item.id}-${index}`}>
            <button
              type="button"
              className="history-item"
              onClick={() => onJump(index)}
              title={item.name}
            >
              {item.name}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
