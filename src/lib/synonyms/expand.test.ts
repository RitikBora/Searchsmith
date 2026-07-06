import { describe, expect, it } from "vitest";
import synonymsJson from "../data/synonyms.json";
import { expand } from "./expand";
import type { SynonymDataset } from "./types";

const dataset = synonymsJson as SynonymDataset;

describe("expand", () => {
  it("includes canonical and variants but excludes abbreviations when toggled off", () => {
    const result = expand(dataset["software-engineer"], { abbreviations: false });
    expect(result).toBe('("Software Engineer" OR "Software Developer" OR Programmer)');
  });

  it("includes abbreviations when toggled on", () => {
    const result = expand(dataset["software-engineer"], { abbreviations: true });
    expect(result).toBe(
      '("Software Engineer" OR "Software Developer" OR Programmer OR SWE OR SDE)'
    );
  });

  it("never includes the related tier, regardless of the toggle", () => {
    const result = expand(dataset["devops-engineer"], { abbreviations: true });
    expect(result).not.toContain("Site Reliability Engineer");
    expect(result).not.toContain("SRE");
  });

  it("quotes a lone multi-word term but skips the parens when there is nothing to OR", () => {
    const result = expand(dataset["devops-engineer"], { abbreviations: true });
    expect(result).toBe('"DevOps Engineer"');
  });

  it("quotes every multi-word term inside the OR-group", () => {
    const result = expand(dataset["frontend-engineer"], { abbreviations: true });
    expect(result).toBe(
      '("Frontend Engineer" OR "Frontend Developer" OR "UI Developer" OR FE)'
    );
  });
});
