import type { AstNode, SeqPart } from "./types";
import { dedupeParts, emitLinkedIn } from "./emit";

export interface PrecedenceIssue {
  // the ambiguous fragment exactly as it will read on LinkedIn
  original: string;
  // the same fragment with the implied AND-binds-tighter grouping made explicit
  interpreted: string;
}

function hasMixedOperators(parts: SeqPart[]): boolean {
  let hasAnd = false;
  let hasOr = false;
  for (const part of parts) {
    if (part.op === "AND") hasAnd = true;
    if (part.op === "OR") hasOr = true;
  }
  return hasAnd && hasOr;
}

// AND binds tighter than OR: cluster consecutive AND-joined parts together,
// starting a new cluster at each OR (and at the very first part).
function clusterByPrecedence(parts: SeqPart[]): SeqPart[][] {
  const clusters: SeqPart[][] = [];
  for (const part of parts) {
    if (part.op === null || part.op === "OR") {
      clusters.push([part]);
    } else {
      clusters[clusters.length - 1].push(part);
    }
  }
  return clusters;
}

function emitInterpreted(parts: SeqPart[]): string {
  return clusterByPrecedence(parts)
    .map((cluster) => {
      const text = cluster.map((p) => emitLinkedIn(p.node)).join(" AND ");
      return cluster.length > 1 ? `(${text})` : text;
    })
    .join(" OR ");
}

export function findPrecedenceIssues(node: AstNode): PrecedenceIssue[] {
  const issues: PrecedenceIssue[] = [];

  function walk(n: AstNode): void {
    if (n.kind === "not" || n.kind === "group") {
      walk(n.child);
      return;
    }

    if (n.kind === "seq") {
      const deduped = dedupeParts(n.parts);
      if (hasMixedOperators(deduped)) {
        issues.push({
          original: emitLinkedIn(n),
          interpreted: emitInterpreted(deduped),
        });
      }
      for (const part of n.parts) walk(part.node);
    }
  }

  walk(node);
  return issues;
}
