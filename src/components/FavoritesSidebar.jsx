import { useEffect } from "react";
import { useIsMobile } from "../hooks/useIsMobile";

export default function FavoritesSidebar({
  favorites,
  selectedId,
  desktopOpen,
  mobileOpen,
  onClose,
  onSelect,
  onRemove,
}) {
  const isMobile = useIsMobile();
  const isVisible = isMobile ? mobileOpen : desktopOpen;

  useEffect(() => {
    if (!isMobile || !mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobile, mobileOpen]);

  if (!isVisible) return null;

  function handleSelect(entryId) {
    onSelect(entryId);
    if (isMobile) onClose?.();
  }

  return (
    <>
      {isMobile && mobileOpen && (
        <button
          type="button"
          className="favorites-backdrop"
          aria-label="Close favorites"
          onClick={onClose}
        />
      )}

      <aside
        className={
          isMobile
            ? "favorites-sidebar favorites-sidebar-open"
            : "favorites-sidebar"
        }
        aria-label="Favorite entries"
      >
        <div className="favorites-header">
          <p className="favorites-title">Favorites</p>
          <button
            type="button"
            className="favorites-close"
            aria-label="Hide favorites"
            onClick={onClose}
          >
            {isMobile ? "×" : "▸"}
          </button>
        </div>

        {favorites.length === 0 ? (
          <p className="favorites-empty">
            Star entries while reading to pin them here for quick access at the table.
          </p>
        ) : (
          <ul className="favorites-list">
            {favorites.map((entry) => (
              <li key={entry.id} className="favorites-item">
                <button
                  type="button"
                  className={
                    selectedId === entry.id
                      ? "favorites-link active"
                      : "favorites-link"
                  }
                  onClick={() => handleSelect(entry.id)}
                >
                  <span className="favorites-link-name">{entry.name}</span>
                  <span className="favorites-link-meta">{entry.category}</span>
                </button>
                <button
                  type="button"
                  className="favorites-remove"
                  aria-label={`Remove ${entry.name} from favorites`}
                  onClick={() => onRemove(entry.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
