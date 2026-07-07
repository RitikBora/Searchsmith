import { describe, expect, it } from "vitest";
import {
  deleteSearch,
  loadSavedSearches,
  MAX_SAVED,
  saveSearch,
  togglePin,
} from "./savedSearches";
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

describe("savedSearches", () => {
  it("starts empty", () => {
    expect(loadSavedSearches(createMemoryStorage())).toEqual([]);
  });

  it("saves a search and persists it across a fresh read", () => {
    const storage = createMemoryStorage();
    saveSearch(storage, {
      name: "Senior React",
      rawText: "React AND Senior",
      pickedConcepts: ["react"],
    });

    const loaded = loadSavedSearches(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toMatchObject({
      name: "Senior React",
      rawText: "React AND Senior",
      pickedConcepts: ["react"],
      pinned: false,
    });
  });

  it("prepends new saves so the most recent is first", () => {
    const storage = createMemoryStorage();
    saveSearch(storage, { name: "First", rawText: "a", pickedConcepts: [] });
    saveSearch(storage, { name: "Second", rawText: "b", pickedConcepts: [] });

    expect(loadSavedSearches(storage).map((s) => s.name)).toEqual([
      "Second",
      "First",
    ]);
  });

  it(`evicts the oldest unpinned entry once past ${MAX_SAVED}`, () => {
    const storage = createMemoryStorage();
    for (let i = 0; i < MAX_SAVED; i++) {
      saveSearch(storage, { name: `Search ${i}`, rawText: `q${i}`, pickedConcepts: [] });
    }
    expect(loadSavedSearches(storage)).toHaveLength(MAX_SAVED);

    const loaded = saveSearch(storage, { name: "Newest", rawText: "qnew", pickedConcepts: [] });
    expect(loaded).toHaveLength(MAX_SAVED);
    expect(loaded.some((s) => s.name === "Search 0")).toBe(false);
    expect(loaded.some((s) => s.name === "Newest")).toBe(true);
  });

  it("never evicts a pinned entry", () => {
    const storage = createMemoryStorage();
    const [keepMe] = saveSearch(storage, { name: "Keep me", rawText: "q", pickedConcepts: [] });
    togglePin(storage, keepMe.id);

    for (let i = 0; i < MAX_SAVED; i++) {
      saveSearch(storage, { name: `Search ${i}`, rawText: `q${i}`, pickedConcepts: [] });
    }

    expect(loadSavedSearches(storage).some((s) => s.name === "Keep me")).toBe(true);
  });

  it("deletes by id", () => {
    const storage = createMemoryStorage();
    const [saved] = saveSearch(storage, { name: "Temp", rawText: "q", pickedConcepts: [] });
    expect(deleteSearch(storage, saved.id)).toEqual([]);
  });

  it("toggles pin state", () => {
    const storage = createMemoryStorage();
    const [saved] = saveSearch(storage, { name: "Temp", rawText: "q", pickedConcepts: [] });
    expect(saved.pinned).toBe(false);

    expect(togglePin(storage, saved.id)[0].pinned).toBe(true);
    expect(togglePin(storage, saved.id)[0].pinned).toBe(false);
  });
});
