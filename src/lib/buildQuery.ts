import { tokenize } from "./compiler/tokenize";
import { parse } from "./compiler/parse";
import { emitLinkedIn, emitXrayQuery } from "./compiler/emit";
import { findPrecedenceIssues, type PrecedenceIssue } from "./compiler/precedence";
import { validateBrackets, type BracketReport } from "./compiler/brackets";
import { expand } from "./synonyms/expand";
import type { SynonymDataset } from "./synonyms/types";

const XRAY_SITE_FILTER = "site:linkedin.com/in/";
const XRAY_SEARCH_BASE = "https://www.google.com/search?q=";
const LINKEDIN_CHAR_LIMIT = 500;

export interface BuildQueryOptions {
  rawText: string;
  pickedConcepts: Set<string>; // entry ids picked from the autocomplete dropdown
  dataset: SynonymDataset;
  // the single v1 "Expand synonyms" master toggle — off means picked terms
  // render as their own bare canonical text, same as an unpicked term
  expandSynonyms: boolean;
}

export interface BuildQueryResult {
  linkedin: string;
  xrayQuery: string;
  xrayUrl: string;
  precedenceIssues: PrecedenceIssue[];
  overLinkedInLimit: boolean;
  bracketReport: BracketReport;
}

export function buildQuery(options: BuildQueryOptions): BuildQueryResult {
  const { rawText, pickedConcepts, dataset, expandSynonyms } = options;
  const ast = parse(tokenize(rawText));

  // re-match by canonical text at compile time (never stored) so an edited
  // or removed term gracefully falls back to plain text
  const pickedByCanonical = new Map<string, string>();
  for (const id of pickedConcepts) {
    const entry = dataset[id];
    if (entry) pickedByCanonical.set(entry.canonical.toLowerCase(), id);
  }

  function expander(termText: string): string | null {
    if (!expandSynonyms) return null;
    const id = pickedByCanonical.get(termText.trim().toLowerCase());
    if (!id) return null;
    return expand(dataset[id], { abbreviations: true });
  }

  const linkedin = emitLinkedIn(ast, expander);
  const body = emitXrayQuery(ast, expander);
  const xrayQuery = body ? `${XRAY_SITE_FILTER} ${body}` : XRAY_SITE_FILTER;
  const xrayUrl = `${XRAY_SEARCH_BASE}${encodeURIComponent(xrayQuery)}`;

  return {
    linkedin,
    xrayQuery,
    xrayUrl,
    precedenceIssues: findPrecedenceIssues(ast),
    overLinkedInLimit: linkedin.length > LINKEDIN_CHAR_LIMIT,
    bracketReport: validateBrackets(rawText),
  };
}
