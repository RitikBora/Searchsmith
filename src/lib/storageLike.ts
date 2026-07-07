// Minimal shape of the Web Storage API — lets storage-backed modules be
// unit-tested with an in-memory fake instead of needing a real DOM.
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
