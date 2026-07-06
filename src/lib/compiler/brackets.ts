export interface BracketReport {
  balanced: boolean;
  unmatchedOpenParens: number[];
  unmatchedCloseParens: number[];
  unclosedQuoteAt: number | null;
}

// Scans raw text (not tokens) so positions map directly to editor offsets
// for future UI highlighting. Parens inside a quoted phrase are literal
// characters, not structure, so bracket counting pauses while in a quote.
export function validateBrackets(raw: string): BracketReport {
  const opens: number[] = [];
  const unmatchedCloseParens: number[] = [];
  let inQuote = false;
  let quoteStart = -1;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];

    if (ch === '"') {
      if (inQuote) {
        inQuote = false;
        quoteStart = -1;
      } else {
        inQuote = true;
        quoteStart = i;
      }
      continue;
    }

    if (inQuote) continue;

    if (ch === "(") {
      opens.push(i);
    } else if (ch === ")") {
      if (opens.length > 0) opens.pop();
      else unmatchedCloseParens.push(i);
    }
  }

  const unclosedQuoteAt = inQuote ? quoteStart : null;

  return {
    balanced:
      opens.length === 0 &&
      unmatchedCloseParens.length === 0 &&
      unclosedQuoteAt === null,
    unmatchedOpenParens: opens,
    unmatchedCloseParens,
    unclosedQuoteAt,
  };
}

// Additive only: appends whatever is missing at the end. Never rewrites or
// removes existing characters, and never guesses where to insert an opening
// bracket for a stray closing one — that would change meaning, not just
// complete it.
export function autoCloseBrackets(raw: string): string {
  const report = validateBrackets(raw);
  let result = raw;
  if (report.unclosedQuoteAt !== null) result += '"';
  result += ")".repeat(report.unmatchedOpenParens.length);
  return result;
}
