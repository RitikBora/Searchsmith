"use client";

import type { SavedSearch } from "@/lib/savedSearches";

export interface SavedSearchesProps {
  searches: SavedSearch[];
  onLoad: (search: SavedSearch) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export function SavedSearches({
  searches,
  onLoad,
  onDelete,
  onTogglePin,
}: SavedSearchesProps) {
  if (searches.length === 0) {
    return (
      <p className="w-full max-w-2xl text-xs text-zinc-500">
        No saved searches yet.
      </p>
    );
  }

  // the list is already newest-first by construction; only pull pinned
  // entries to the front, keeping everything else in place (stable sort)
  const sorted = [...searches].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <ul className="flex w-full max-w-2xl flex-col gap-1 text-sm">
      {sorted.map((s) => (
        <li
          key={s.id}
          className="flex items-center gap-2 rounded border border-zinc-200 px-2 py-1 dark:border-zinc-800"
        >
          <button
            type="button"
            onClick={() => onLoad(s)}
            className="flex-1 truncate text-left"
          >
            {s.pinned ? "[pinned] " : ""}
            {s.name}
          </button>
          <button
            type="button"
            onClick={() => onTogglePin(s.id)}
            className="shrink-0 text-xs text-zinc-500"
          >
            {s.pinned ? "Unpin" : "Pin"}
          </button>
          <button
            type="button"
            onClick={() => onDelete(s.id)}
            className="shrink-0 text-xs text-red-600"
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
