export type Token =
  | { type: "LPAREN" }
  | { type: "RPAREN" }
  | { type: "AND" }
  | { type: "OR" }
  | { type: "NOT" }
  | { type: "WORD"; value: string }
  | { type: "QUOTED"; value: string };

export type AstNode =
  | { kind: "empty" }
  | { kind: "term"; text: string; quoted: boolean }
  | { kind: "not"; child: AstNode }
  | { kind: "group"; child: AstNode }
  | { kind: "seq"; parts: SeqPart[] };

export type SeqPart = { op: "AND" | "OR" | null; node: AstNode };

export interface CompileResult {
  linkedin: string;
  xrayQuery: string;
  xrayUrl: string;
}
