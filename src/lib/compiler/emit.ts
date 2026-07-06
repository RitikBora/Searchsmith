import type { AstNode, SeqPart } from "./types";

type Mode = "linkedin" | "xray";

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

function emitNode(node: AstNode, mode: Mode): string {
  switch (node.kind) {
    case "empty":
      return "";

    case "term":
      return quoteIfNeeded(node.text);

    case "not": {
      const inner = emitNode(node.child, mode);
      if (!inner) return "";
      return mode === "xray" ? `-${inner}` : `NOT ${inner}`;
    }

    case "group": {
      const inner = emitNode(node.child, mode);
      return inner ? `(${inner})` : "";
    }

    case "seq": {
      let out = "";
      for (const part of dedupeParts(node.parts)) {
        const text = emitNode(part.node, mode);
        if (!text) continue;
        out = out === "" ? text : `${out} ${part.op} ${text}`;
      }
      return out;
    }
  }
}

export function emitLinkedIn(node: AstNode): string {
  return emitNode(node, "linkedin");
}

export function emitXrayQuery(node: AstNode): string {
  return emitNode(node, "xray");
}
