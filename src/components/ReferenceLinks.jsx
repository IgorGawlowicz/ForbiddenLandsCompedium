export default function ReferenceLinks({ references, onOpenReference }) {
  if (!references?.length) return null;

  return (
    <div className="field references-field">
      <dt>References</dt>
      <dd>
        <ul className="reference-list">
          {references.map((ref) => (
            <li key={`${ref.targetId}-${ref.context}`}>
              {ref.available ? (
                <button
                  type="button"
                  className="reference-link"
                  onClick={() => onOpenReference(ref)}
                >
                  <span className="reference-label">{ref.label}</span>
                  {ref.context && (
                    <span className="reference-context">{ref.context}</span>
                  )}
                </button>
              ) : (
                <span className="reference-missing" title="Not found in compendium">
                  <span className="reference-label">{ref.targetId}</span>
                  {ref.context && (
                    <span className="reference-context">{ref.context}</span>
                  )}
                </span>
              )}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}
