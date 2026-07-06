import { describe, expect, it } from "vitest";
import synonymsJson from "../data/synonyms.json";
import { validateDataset } from "./validate";
import type { SynonymDataset } from "./types";

const dataset = synonymsJson as SynonymDataset;

describe("synonyms dataset", () => {
  it("passes schema validation with no errors", () => {
    expect(validateDataset(dataset)).toEqual([]);
  });

  it("has between 40 and 60 curated concepts", () => {
    const count = Object.keys(dataset).length;
    expect(count).toBeGreaterThanOrEqual(40);
    expect(count).toBeLessThanOrEqual(60);
  });

  it("flags PM as ambiguous across all three roles that share it", () => {
    const pmEntries = ["product-manager", "project-manager", "program-manager"];
    for (const id of pmEntries) {
      expect(dataset[id]?.abbreviations).toContain("PM");
      expect(dataset[id]?.ambiguous).toBe(true);
    }
  });

  it("keeps related populated for some entries but never mixed into a live tier", () => {
    const withRelated = Object.values(dataset).filter((e) => e.related.length > 0);
    expect(withRelated.length).toBeGreaterThan(0);

    for (const [id, entry] of Object.entries(dataset)) {
      for (const term of entry.related) {
        expect(entry.abbreviations, `${id}: "${term}" leaked into abbreviations`).not.toContain(term);
        expect(entry.variants, `${id}: "${term}" leaked into variants`).not.toContain(term);
      }
    }
  });
});
