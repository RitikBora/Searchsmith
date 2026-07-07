import { describe, expect, it } from "vitest";
import { loadExpandSynonymsPref, saveExpandSynonymsPref } from "./prefs";
import type { StorageLike } from "./storageLike";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe("expandSynonymsPref", () => {
  it("defaults to on when nothing is stored", () => {
    expect(loadExpandSynonymsPref(createMemoryStorage())).toBe(true);
  });

  it("persists an explicit off", () => {
    const storage = createMemoryStorage();
    saveExpandSynonymsPref(storage, false);
    expect(loadExpandSynonymsPref(storage)).toBe(false);
  });

  it("persists an explicit on", () => {
    const storage = createMemoryStorage();
    saveExpandSynonymsPref(storage, false);
    saveExpandSynonymsPref(storage, true);
    expect(loadExpandSynonymsPref(storage)).toBe(true);
  });
});
