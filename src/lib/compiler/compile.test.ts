import { describe, expect, it } from "vitest";
import { compile } from "./compile";

describe("compile", () => {
  it("returns empty outputs for empty input", () => {
    const result = compile("");
    expect(result.linkedin).toBe("");
    expect(result.xrayQuery).toBe("site:linkedin.com/in/");
    expect(result.xrayUrl).toContain("site%3Alinkedin.com%2Fin%2F");
  });

  it("quotes multi-word phrases typed without quotes", () => {
    expect(compile("Software Engineer").linkedin).toBe('"Software Engineer"');
  });

  it("leaves single-word terms unquoted", () => {
    expect(compile("React").linkedin).toBe("React");
  });

  it("preserves user-provided quotes on a phrase", () => {
    expect(compile('"Site Reliability Engineer"').linkedin).toBe(
      '"Site Reliability Engineer"'
    );
  });

  it("normalizes operator case and whitespace without altering term case", () => {
    expect(compile("react   or    vue").linkedin).toBe("react OR vue");
  });

  it("handles AND/OR mixing at the same level without reordering", () => {
    expect(compile("React OR Vue AND Senior").linkedin).toBe(
      "React OR Vue AND Senior"
    );
  });

  it("handles nested brackets", () => {
    const result = compile('(React OR Vue) AND (Remote OR "New York")');
    expect(result.linkedin).toBe('(React OR Vue) AND (Remote OR "New York")');
  });

  it("keeps NOT as a keyword for LinkedIn but converts it to a dash for X-ray", () => {
    const result = compile("Java NOT Python");
    expect(result.linkedin).toBe("Java AND NOT Python");
    expect(result.xrayQuery).toBe("site:linkedin.com/in/ Java AND -Python");
  });

  it("attaches the dash directly to a quoted NOT phrase, no space", () => {
    const result = compile('NOT "Project Manager"');
    expect(result.xrayQuery).toBe(
      'site:linkedin.com/in/ -"Project Manager"'
    );
  });

  it("dedupes identical terms within an OR chain", () => {
    expect(compile("React OR React OR Vue").linkedin).toBe("React OR Vue");
  });

  it("does not dedupe identical terms across an AND boundary", () => {
    expect(compile("React AND React").linkedin).toBe("React AND React");
  });

  it("treats a location as an ordinary keyword, not a special field", () => {
    const result = compile('"Software Engineer" Bangalore');
    expect(result.xrayQuery).toBe(
      'site:linkedin.com/in/ "Software Engineer" AND Bangalore'
    );
  });

  it("builds a correctly encoded X-ray URL", () => {
    const result = compile("React OR Vue");
    expect(result.xrayUrl).toBe(
      `https://www.google.com/search?q=${encodeURIComponent(
        "site:linkedin.com/in/ React OR Vue"
      )}`
    );
  });
});
