import type { AstNode, SeqPart, Token } from "./types";

class Parser {
  private pos = 0;

  constructor(private tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token | undefined {
    return this.tokens[this.pos++];
  }

  parseExpression(): AstNode {
    const first = this.tryParseUnary();
    if (!first) return { kind: "empty" };

    const parts: SeqPart[] = [{ op: null, node: first }];

    for (;;) {
      const tok = this.peek();
      if (!tok) break;

      if (tok.type === "AND" || tok.type === "OR") {
        this.next();
        const node = this.tryParseUnary();
        if (!node) break; // trailing operator with nothing after it
        parts.push({ op: tok.type, node });
        continue;
      }

      if (tok.type === "RPAREN") break;

      // two primaries with no explicit operator between them: implicit AND
      const node = this.tryParseUnary();
      if (!node) break;
      parts.push({ op: "AND", node });
    }

    return parts.length === 1 ? parts[0].node : { kind: "seq", parts };
  }

  private tryParseUnary(): AstNode | null {
    const tok = this.peek();
    if (!tok) return null;

    if (tok.type === "NOT") {
      this.next();
      const child = this.tryParseUnary();
      if (!child) return null; // dangling NOT with nothing after it
      return { kind: "not", child };
    }

    return this.tryParsePrimary();
  }

  private tryParsePrimary(): AstNode | null {
    const tok = this.peek();
    if (!tok) return null;

    if (tok.type === "LPAREN") {
      this.next();
      const inner = this.parseExpression();
      const closing = this.peek();
      if (closing && closing.type === "RPAREN") this.next();
      return { kind: "group", child: inner };
    }

    if (tok.type === "QUOTED") {
      this.next();
      return { kind: "term", text: tok.value, quoted: true };
    }

    if (tok.type === "WORD") {
      const words: string[] = [];
      while (this.peek()?.type === "WORD") {
        words.push((this.next() as { type: "WORD"; value: string }).value);
      }
      return { kind: "term", text: words.join(" "), quoted: false };
    }

    // AND / OR / RPAREN found where a primary was expected
    return null;
  }
}

export function parse(tokens: Token[]): AstNode {
  return new Parser(tokens).parseExpression();
}
