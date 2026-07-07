import { describe, expect, it } from "vitest";
import synonymsJson from "./data/synonyms.json";
import { TEMPLATES } from "./templates";
import type { SynonymDataset } from "./synonyms/types";

const dataset = synonymsJson as SynonymDataset;

describe("TEMPLATES", () => {
  it("only references concept ids that actually exist in the dataset", () => {
    for (const template of TEMPLATES) {
      for (const id of template.pickedConcepts) {
        expect(dataset[id], `${template.label}: unknown concept id "${id}"`).toBeDefined();
      }
    }
  });

  it("only picks concepts whose canonical text actually appears in the template's rawText", () => {
    for (const template of TEMPLATES) {
      for (const id of template.pickedConcepts) {
        const canonical = dataset[id].canonical;
        expect(
          template.rawText.includes(canonical),
          `${template.label}: "${canonical}" not found in rawText`
        ).toBe(true);
      }
    }
  });
});
