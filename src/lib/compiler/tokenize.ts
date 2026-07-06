import type { Token } from "./types";

const KEYWORDS: Record<string, "AND" | "OR" | "NOT"> = {
  and: "AND",
  or: "OR",
  not: "NOT",
};

const BOUNDARY = " \t\n\r()\"";

export function tokenize(raw: string): Token[] {
  const tokens: Token[] = [];
  const n = raw.length;
  let i = 0;

  while (i < n) {
    const ch = raw[i];

    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      i++;
      continue;
    }

    if (ch === "(") {
      tokens.push({ type: "LPAREN" });
      i++;
      continue;
    }

    if (ch === ")") {
      tokens.push({ type: "RPAREN" });
      i++;
      continue;
    }

    if (ch === '"') {
      i++; // skip opening quote
      const start = i;
      while (i < n && raw[i] !== '"') i++;
      const value = raw.slice(start, i).trim();
      if (i < n) i++; // skip closing quote
      if (value.length > 0) tokens.push({ type: "QUOTED", value });
      continue;
    }

    const start = i;
    while (i < n && !BOUNDARY.includes(raw[i])) i++;
    const word = raw.slice(start, i);
    const lower = word.toLowerCase();
    if (lower in KEYWORDS) {
      tokens.push({ type: KEYWORDS[lower] });
    } else {
      tokens.push({ type: "WORD", value: word });
    }
  }

  return tokens;
}
