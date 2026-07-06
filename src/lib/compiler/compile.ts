import { tokenize } from "./tokenize";
import { parse } from "./parse";
import { emitLinkedIn, emitXrayQuery } from "./emit";
import type { CompileResult } from "./types";

const XRAY_SITE_FILTER = "site:linkedin.com/in/";
const XRAY_SEARCH_BASE = "https://www.google.com/search?q=";

export function compile(rawText: string): CompileResult {
  const ast = parse(tokenize(rawText));

  const linkedin = emitLinkedIn(ast);
  const body = emitXrayQuery(ast);
  const xrayQuery = body ? `${XRAY_SITE_FILTER} ${body}` : XRAY_SITE_FILTER;
  const xrayUrl = `${XRAY_SEARCH_BASE}${encodeURIComponent(xrayQuery)}`;

  return { linkedin, xrayQuery, xrayUrl };
}
