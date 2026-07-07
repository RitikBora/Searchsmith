import { describe, expect, it } from "vitest";
import synonymsJson from "./data/synonyms.json";
import { buildQuery } from "./buildQuery";
import type { SynonymDataset } from "./synonyms/types";

const dataset = synonymsJson as SynonymDataset;

describe("buildQuery", () => {
  it("expands a picked concept and leaves an unpicked term bare", () => {
    const result = buildQuery({
      rawText: "Software Engineer AND React",
      pickedConcepts: new Set(["software-engineer"]),
      dataset,
      expandSynonyms: true,
    });
    expect(result.linkedin).toBe(
      '("Software Engineer" OR "Software Developer" OR Programmer OR SWE OR SDE) AND React'
    );
  });

  it("collapses to the bare canonical when the toggle is off", () => {
    const result = buildQuery({
      rawText: "Software Engineer AND React",
      pickedConcepts: new Set(["software-engineer"]),
      dataset,
      expandSynonyms: false,
    });
    expect(result.linkedin).toBe('"Software Engineer" AND React');
  });

  it("does not expand a term that was never picked, even if it matches a concept", () => {
    const result = buildQuery({
      rawText: "Software Engineer AND React",
      pickedConcepts: new Set(),
      dataset,
      expandSynonyms: true,
    });
    expect(result.linkedin).toBe('"Software Engineer" AND React');
  });

  it("gracefully no-ops if the recruiter edits the picked concept's text away", () => {
    const result = buildQuery({
      rawText: "Backend Engineer AND React",
      pickedConcepts: new Set(["software-engineer"]),
      dataset,
      expandSynonyms: true,
    });
    expect(result.linkedin).toBe('"Backend Engineer" AND React');
  });

  it("flags a precedence-ambiguous query the same way the raw compiler does", () => {
    const result = buildQuery({
      rawText: "React OR Vue AND Senior",
      pickedConcepts: new Set(),
      dataset,
      expandSynonyms: true,
    });
    expect(result.precedenceIssues).toHaveLength(1);
    expect(result.precedenceIssues[0].interpreted).toBe("React OR (Vue AND Senior)");
  });

  it("flags overLinkedInLimit only once the LinkedIn string crosses 500 chars", () => {
    const short = buildQuery({
      rawText: "React",
      pickedConcepts: new Set(),
      dataset,
      expandSynonyms: true,
    });
    expect(short.overLinkedInLimit).toBe(false);

    const long = buildQuery({
      rawText: Array.from({ length: 60 }, (_, i) => `Skill${i}`).join(" OR "),
      pickedConcepts: new Set(),
      dataset,
      expandSynonyms: true,
    });
    expect(long.overLinkedInLimit).toBe(true);
  });

  it("reports a balanced bracket state for a well-formed query", () => {
    const result = buildQuery({
      rawText: "(React OR Vue) AND Senior",
      pickedConcepts: new Set(),
      dataset,
      expandSynonyms: true,
    });
    expect(result.bracketReport.balanced).toBe(true);
  });

  it("reports an unbalanced bracket state, unaffected by the toggle or picks", () => {
    const result = buildQuery({
      rawText: "(React OR Vue AND Senior",
      pickedConcepts: new Set(),
      dataset,
      expandSynonyms: true,
    });
    expect(result.bracketReport.balanced).toBe(false);
    expect(result.bracketReport.unmatchedOpenParens).toEqual([0]);
  });

  it("produces a valid encoded X-ray URL with expansion applied", () => {
    const result = buildQuery({
      rawText: "Software Engineer",
      pickedConcepts: new Set(["software-engineer"]),
      dataset,
      expandSynonyms: true,
    });
    expect(result.xrayQuery).toBe(
      'site:linkedin.com/in/ ("Software Engineer" OR "Software Developer" OR Programmer OR SWE OR SDE)'
    );
    expect(result.xrayUrl).toBe(
      `https://www.google.com/search?q=${encodeURIComponent(result.xrayQuery)}`
    );
  });
});
