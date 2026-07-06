import type { SynonymEntry } from "./types";

export interface ExpandOptions {
  abbreviations: boolean;
}

function quotePhrase(text: string): string {
  return text.includes(" ") ? `"${text}"` : text;
}

// related is never included here — it stays dormant until it's an explicit,
// opt-in tier (v1.1). Only canonical + variants (always) + abbreviations
// (toggle-gated) ever expand.
export function expand(entry: SynonymEntry, options: ExpandOptions): string {
  const terms = [entry.canonical, ...entry.variants];
  if (options.abbreviations) terms.push(...entry.abbreviations);

  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const term of terms) {
    const key = term.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(term);
  }

  const quoted = deduped.map(quotePhrase);
  return quoted.length > 1 ? `(${quoted.join(" OR ")})` : (quoted[0] ?? "");
}
