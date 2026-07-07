import { describe, expect, it } from "vitest";
import {
  buildShareUrl,
  decodeShareState,
  encodeShareState,
  parseShareHash,
} from "./shareLink";

describe("shareLink", () => {
  it("round-trips rawText and pickedConcepts through encode/decode", () => {
    const state = {
      rawText: 'Software Engineer AND (React OR Vue) NOT "Project Manager"',
      pickedConcepts: ["software-engineer", "react"],
    };
    const decoded = decodeShareState(encodeShareState(state));
    expect(decoded).toEqual(state);
  });

  it("round-trips non-ASCII characters safely", () => {
    const state = { rawText: "Développeur Bengaluru café", pickedConcepts: [] };
    expect(decodeShareState(encodeShareState(state))).toEqual(state);
  });

  it("returns null for garbage input instead of throwing", () => {
    expect(decodeShareState("not-valid-base64!!!")).toBeNull();
  });

  it("returns null for well-formed base64 that isn't a ShareState", () => {
    const encoded = btoa(JSON.stringify({ foo: "bar" }));
    expect(decodeShareState(encoded)).toBeNull();
  });

  it("builds a full share URL and parses it back out of a location.hash", () => {
    const state = { rawText: "React OR Vue", pickedConcepts: ["react"] };
    const url = buildShareUrl("https://example.com", "/", state);
    const hash = url.slice(url.indexOf("#"));
    expect(parseShareHash(hash)).toEqual(state);
  });

  it("returns null when the hash has no share payload", () => {
    expect(parseShareHash("")).toBeNull();
    expect(parseShareHash("#somethingelse")).toBeNull();
  });
});
