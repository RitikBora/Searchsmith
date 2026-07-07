import type { StorageLike } from "./storageLike";

const EXPAND_SYNONYMS_KEY = "boolean-builder:expand-synonyms";

export function loadExpandSynonymsPref(storage: StorageLike): boolean {
  const raw = storage.getItem(EXPAND_SYNONYMS_KEY);
  return raw === null ? true : raw === "true"; // default on
}

export function saveExpandSynonymsPref(storage: StorageLike, value: boolean): void {
  storage.setItem(EXPAND_SYNONYMS_KEY, String(value));
}
