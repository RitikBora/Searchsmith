import type { StorageLike } from "./storageLike";

export interface SavedSearch {
  id: string;
  name: string;
  rawText: string;
  pickedConcepts: string[];
  timestamp: number;
  pinned: boolean;
}

const STORAGE_KEY = "boolean-builder:saved-searches";
export const MAX_SAVED = 10;

function readAll(storage: StorageLike): SavedSearch[] {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(storage: StorageLike, searches: SavedSearch[]): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(searches));
}

// Caps the list at MAX_SAVED, evicting the oldest *unpinned* entries first.
// The list is always kept newest-first by construction (new saves are
// prepended), so "oldest" just means "furthest from the front" — no
// timestamp comparison needed, which keeps this correct even when several
// saves land in the same millisecond.
function applyCap(searches: SavedSearch[]): SavedSearch[] {
  if (searches.length <= MAX_SAVED) return searches;

  const pinnedCount = searches.filter((s) => s.pinned).length;
  const unpinnedBudget = Math.max(0, MAX_SAVED - pinnedCount);

  let unpinnedSeen = 0;
  const kept = searches.filter((s) => {
    if (s.pinned) return true;
    if (unpinnedSeen < unpinnedBudget) {
      unpinnedSeen++;
      return true;
    }
    return false;
  });

  return kept;
}

export function loadSavedSearches(storage: StorageLike): SavedSearch[] {
  return readAll(storage);
}

export function saveSearch(
  storage: StorageLike,
  input: { name: string; rawText: string; pickedConcepts: string[] }
): SavedSearch[] {
  const entry: SavedSearch = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name,
    rawText: input.rawText,
    pickedConcepts: input.pickedConcepts,
    timestamp: Date.now(),
    pinned: false,
  };

  const next = applyCap([entry, ...readAll(storage)]);
  writeAll(storage, next);
  return next;
}

export function deleteSearch(storage: StorageLike, id: string): SavedSearch[] {
  const next = readAll(storage).filter((s) => s.id !== id);
  writeAll(storage, next);
  return next;
}

export function togglePin(storage: StorageLike, id: string): SavedSearch[] {
  const next = readAll(storage).map((s) =>
    s.id === id ? { ...s, pinned: !s.pinned } : s
  );
  writeAll(storage, next);
  return next;
}
