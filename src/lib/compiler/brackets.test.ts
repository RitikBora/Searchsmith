import { describe, expect, it } from "vitest";
import { autoCloseBrackets, validateBrackets } from "./brackets";

describe("validateBrackets", () => {
  it("flags balanced input as balanced", () => {
    const report = validateBrackets("(React OR Vue) AND Senior");
    expect(report.balanced).toBe(true);
    expect(report.unmatchedOpenParens).toEqual([]);
    expect(report.unmatchedCloseParens).toEqual([]);
    expect(report.unclosedQuoteAt).toBeNull();
  });

  it("reports the position of an unclosed opening paren", () => {
    const report = validateBrackets("(React OR Vue AND Senior");
    expect(report.balanced).toBe(false);
    expect(report.unmatchedOpenParens).toEqual([0]);
  });

  it("reports the position of a stray closing paren", () => {
    const report = validateBrackets("React OR Vue) AND Senior");
    expect(report.balanced).toBe(false);
    expect(report.unmatchedCloseParens).toEqual([12]);
  });

  it("reports an unclosed quote position", () => {
    const report = validateBrackets('Java AND "Site Reliability Engineer');
    expect(report.balanced).toBe(false);
    expect(report.unclosedQuoteAt).toBe(9);
  });

  it("ignores parens that live inside a quoted phrase", () => {
    const report = validateBrackets('"Software (Backend) Engineer"');
    expect(report.balanced).toBe(true);
  });
});

describe("autoCloseBrackets", () => {
  it("appends missing closing parens without touching existing text", () => {
    expect(autoCloseBrackets("(React OR (Vue AND Senior")).toBe(
      "(React OR (Vue AND Senior))"
    );
  });

  it("closes a dangling quote before closing parens", () => {
    expect(
      autoCloseBrackets('(Java AND "Site Reliability Engineer')
    ).toBe('(Java AND "Site Reliability Engineer")');
  });

  it("leaves already-balanced input untouched", () => {
    const raw = "(React OR Vue) AND Senior";
    expect(autoCloseBrackets(raw)).toBe(raw);
  });

  it("does not attempt to fix a stray closing paren", () => {
    const raw = "React OR Vue) AND Senior";
    expect(autoCloseBrackets(raw)).toBe(raw);
  });
});
