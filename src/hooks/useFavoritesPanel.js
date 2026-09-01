import { useEffect, useState } from "react";

const STORAGE_KEY = "fl-compendium-favorites-panel-open";

function readStoredPanelOpen() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return false;
    return raw === "true";
  } catch {
    return false;
  }
}

function writeStoredPanelOpen(open) {
  localStorage.setItem(STORAGE_KEY, String(open));
}

export function useFavoritesPanel(favoriteCount) {
  const [open, setOpen] = useState(() =>
    favoriteCount > 0 ? readStoredPanelOpen() : false,
  );

  useEffect(() => {
    if (favoriteCount === 0) {
      setOpen(false);
      return;
    }
    writeStoredPanelOpen(open);
  }, [open, favoriteCount]);

  return [open, setOpen];
}
