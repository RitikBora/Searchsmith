import type { SynonymDataset } from "./types";

const CATEGORIES = new Set(["title", "skill", "geo"]);
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LIST_FIELDS = [
  "surfaceForms",
  "abbreviations",
  "variants",
  "related",
] as const;

export function validateDataset(dataset: SynonymDataset): string[] {
  const errors: string[] = [];
  const seenCanonical = new Set<string>();

  for (const [id, entry] of Object.entries(dataset)) {
    if (!ID_PATTERN.test(id)) {
      errors.push(`${id}: id must be kebab-case`);
    }

    if (!entry.canonical?.trim()) {
      errors.push(`${id}: canonical is required`);
    } else {
      const key = entry.canonical.toLowerCase();
      if (seenCanonical.has(key)) {
        errors.push(`${id}: duplicate canonical "${entry.canonical}"`);
      }
      seenCanonical.add(key);
    }

    if (!CATEGORIES.has(entry.category)) {
      errors.push(`${id}: invalid category "${entry.category}"`);
    }

    if (typeof entry.ambiguous !== "boolean") {
      errors.push(`${id}: ambiguous must be a boolean`);
    }

    for (const field of LIST_FIELDS) {
      const list = entry[field];
      if (!Array.isArray(list)) {
        errors.push(`${id}: ${field} must be an array`);
        continue;
      }
      const lower = list.map((v) => v.toLowerCase());
      if (list.some((v) => typeof v !== "string" || !v.trim())) {
        errors.push(`${id}: ${field} contains an empty or non-string value`);
      }
      if (new Set(lower).size !== lower.length) {
        errors.push(`${id}: ${field} has a duplicate entry`);
      }
    }

    const hasExpansion = LIST_FIELDS.some((field) => entry[field].length > 0);
    if (!hasExpansion) {
      errors.push(`${id}: empty group — no abbreviations, variants, related, or surfaceForms`);
    }

    // a term must not be double-classified within the same entry
    const classifiedIn = new Map<string, string>();
    for (const field of ["abbreviations", "variants", "related"] as const) {
      for (const value of entry[field]) {
        const key = value.toLowerCase();
        const existing = classifiedIn.get(key);
        if (existing) {
          errors.push(`${id}: "${value}" appears in both ${existing} and ${field}`);
        } else {
          classifiedIn.set(key, field);
        }
      }
    }
  }

  return errors;
}
