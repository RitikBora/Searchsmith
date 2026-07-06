export type Category = "title" | "skill" | "geo";

export interface SynonymEntry {
  canonical: string;
  category: Category;
  surfaceForms: string[];
  abbreviations: string[]; // default-ON expansion
  variants: string[]; // default-ON expansion
  related: string[]; // curated, DORMANT in v1 — never emitted by expand()
  ambiguous: boolean;
}

export type SynonymDataset = Record<string, SynonymEntry>;
