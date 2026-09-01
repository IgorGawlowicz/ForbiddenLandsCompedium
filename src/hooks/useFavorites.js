import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "fl-compendium-favorites";

function readStoredFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeStoredFavorites(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState(readStoredFavorites);

  useEffect(() => {
    writeStoredFavorites(favoriteIds);
  }, [favoriteIds]);

  const isFavorite = useCallback(
    (entryId) => favoriteIds.includes(entryId),
    [favoriteIds],
  );

  const addFavorite = useCallback((entryId) => {
    setFavoriteIds((current) => {
      if (current.includes(entryId)) return current;
      return [entryId, ...current];
    });
  }, []);

  const removeFavorite = useCallback((entryId) => {
    setFavoriteIds((current) => current.filter((id) => id !== entryId));
  }, []);

  const toggleFavorite = useCallback((entryId) => {
    setFavoriteIds((current) =>
      current.includes(entryId)
        ? current.filter((id) => id !== entryId)
        : [entryId, ...current],
    );
  }, []);

  return {
    favoriteIds,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  };
}
