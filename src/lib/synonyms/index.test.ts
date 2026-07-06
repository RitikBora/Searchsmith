import { describe, expect, it } from "vitest";
import synonymsJson from "../data/synonyms.json";
import { createSynonymIndex } from "./index";
import type { SynonymDataset } from "./types";

const dataset = synonymsJson as SynonymDataset;
const index = createSynonymIndex(dataset);

describe("createSynonymIndex", () => {
  it("resolves an abbreviation to its canonical group", () => {
    expect(index.lookup("SDE")).toEqual(["software-engineer"]);
  });

  it("resolves the canonical term to the same group", () => {
    expect(index.lookup("Software Engineer")).toEqual(["software-engineer"]);
  });

  it("is case-insensitive", () => {
    expect(index.lookup("sde")).toEqual(["software-engineer"]);
  });

  it("returns multiple hits for an ambiguous abbreviation", () => {
    expect(index.lookup("PM").sort()).toEqual(
      ["product-manager", "program-manager", "project-manager"].sort()
    );
  });

  it("returns an empty array for an unknown term", () => {
    expect(index.lookup("Blockchain Engineer")).toEqual([]);
  });

  it("never resolves a dormant related term", () => {
    // "Site Reliability Engineer" is only listed under devops-engineer's
    // related tier, which must stay invisible to lookup in v1.
    expect(index.lookup("Platform Engineer")).toEqual([]);
  });

  it("ranks a prefix match with canonical-starts-with first", () => {
    const results = index.searchPrefix("soft");
    expect(results[0].id).toBe("software-engineer");
  });

  it("finds a match via an abbreviation prefix too", () => {
    const ids = index.searchPrefix("sd").map((r) => r.id);
    expect(ids).toContain("software-engineer");
  });

  it("returns no prefix matches for an empty query", () => {
    expect(index.searchPrefix("")).toEqual([]);
  });
});
