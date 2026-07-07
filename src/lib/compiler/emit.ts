import type { AstNode, SeqPart } from "./types";

type Mode = "linkedin" | "xray";

// Given a term's raw text, return its expansion string, or null to render
// the term as plain (quoted-if-needed) text. Lets the picked-concept
// expansion logic (Phase 6) hook in without this module knowing about the
// synonym dataset at all.
export type Expander = (text: string) => string | null;

function signature(node: AstNode): string {
  switch (node.kind) {
    case "empty":
      return "";
    case "term":
      return `t:${node.text.trim().toLowerCase()}`;
    case "not":
      return `not:${signature(node.child)}`;
    case "group":
      return `grp:${signature(node.child)}`;
    case "seq":
      return `seq:${node.parts
        .map((p) => `${p.op ?? ""}:${signature(p.node)}`)
        .join(",")}`;
  }
}

// Dedupe only applies within an unbroken OR-chain; an AND starts a fresh group.
export function dedupeParts(parts: SeqPart[]): SeqPart[] {
  const result: SeqPart[] = [];
  let seen = new Set<string>();

  for (const part of parts) {
    if (part.op === "AND") seen = new Set<string>();

    const sig = signature(part.node);
    if (part.op === "OR" && seen.has(sig)) continue;

    seen.add(sig);
    result.push(part);
  }

  return result;
}

function quoteIfNeeded(text: string): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  return normalized.includes(" ") ? `"${normalized}"` : normalized;
}

function emitNode(node: AstNode, mode: Mode, expander?: Expander): string {
  switch (node.kind) {
    case "empty":
      return "";

    case "term":
      return expander?.(node.text) ?? quoteIfNeeded(node.text);

    case "not": {
      const inner = emitNode(node.child, mode, expander);
      if (!inner) return "";
      return mode === "xray" ? `-${inner}` : `NOT ${inner}`;
    }

    case "group": {
      const inner = emitNode(node.child, mode, expander);
      return inner ? `(${inner})` : "";
    }

    case "seq": {
      let out = "";
      for (const part of dedupeParts(node.parts)) {
        const text = emitNode(part.node, mode, expander);
        if (!text) continue;
        out = out === "" ? text : `${out} ${part.op} ${text}`;
      }
      return out;
    }
  }
}

export function emitLinkedIn(node: AstNode, expander?: Expander): string {
  return emitNode(node, "linkedin", expander);
}

export function emitXrayQuery(node: AstNode, expander?: Expander): string {
  return emitNode(node, "xray", expander);
}
