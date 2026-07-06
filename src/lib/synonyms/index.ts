import type { SynonymDataset, SynonymEntry } from "./types";

export interface SearchResult {
  id: string;
  entry: SynonymEntry;
}

export interface SynonymIndex {
  dataset: SynonymDataset;
  lookup(term: string): string[];
  searchPrefix(prefix: string): SearchResult[];
}

// related is curated but dormant in v1 — deliberately excluded so it never
// surfaces via lookup or autocomplete until it goes live.
function buildMap(dataset: SynonymDataset): Map<string, string[]> {
  const map = new Map<string, string[]>();

  for (const [id, entry] of Object.entries(dataset)) {
    const forms = [
      entry.canonical,
      ...entry.surfaceForms,
      ...entry.abbreviations,
      ...entry.variants,
    ];

    for (const form of forms) {
      const key = form.toLowerCase();
      const ids = map.get(key);
      if (ids) {
        if (!ids.includes(id)) ids.push(id);
      } else {
        map.set(key, [id]);
      }
    }
  }

  return map;
}

export function createSynonymIndex(dataset: SynonymDataset): SynonymIndex {
  const map = buildMap(dataset);

  function lookup(term: string): string[] {
    return map.get(term.trim().toLowerCase()) ?? [];
  }

  function searchPrefix(prefix: string): SearchResult[] {
    const p = prefix.trim().toLowerCase();
    if (!p) return [];

    const matched = new Set<string>();
    for (const [key, ids] of map) {
      if (key.startsWith(p)) {
        for (const id of ids) matched.add(id);
      }
    }

    return Array.from(matched)
      .map((id) => ({ id, entry: dataset[id] }))
      .sort((a, b) => {
        const aStarts = a.entry.canonical.toLowerCase().startsWith(p);
        const bStarts = b.entry.canonical.toLowerCase().startsWith(p);
        if (aStarts !== bStarts) return aStarts ? -1 : 1;
        return a.entry.canonical.localeCompare(b.entry.canonical);
      });
  }

  return { dataset, lookup, searchPrefix };
}
