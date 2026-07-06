import { describe, expect, it } from "vitest";
import { tokenize } from "./tokenize";
import { parse } from "./parse";
import { findPrecedenceIssues } from "./precedence";

function issuesFor(raw: string) {
  return findPrecedenceIssues(parse(tokenize(raw)));
}

describe("findPrecedenceIssues", () => {
  it("flags mixed AND/OR at the top level and explains the grouping", () => {
    const issues = issuesFor("React OR Vue AND Senior");
    expect(issues).toHaveLength(1);
    expect(issues[0].original).toBe("React OR Vue AND Senior");
    expect(issues[0].interpreted).toBe("React OR (Vue AND Senior)");
  });

  it("does not flag a query that is already explicitly bracketed", () => {
    expect(issuesFor("React OR (Vue AND Senior)")).toHaveLength(0);
  });

  it("does not flag a query using only one operator", () => {
    expect(issuesFor("React OR Vue OR Angular")).toHaveLength(0);
    expect(issuesFor("React AND Vue AND Angular")).toHaveLength(0);
  });

  it("flags ambiguity nested inside an explicit group, not the outer level", () => {
    const issues = issuesFor("(React AND Vue OR Angular) AND Remote");
    expect(issues).toHaveLength(1);
    expect(issues[0].original).toBe("React AND Vue OR Angular");
    expect(issues[0].interpreted).toBe("(React AND Vue) OR Angular");
  });

  it("is not confused by NOT inside a mixed clause", () => {
    const issues = issuesFor("React OR Vue AND NOT Intern");
    expect(issues).toHaveLength(1);
    expect(issues[0].interpreted).toBe("React OR (Vue AND NOT Intern)");
  });
});
