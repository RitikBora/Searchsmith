"use client";

import { useRef, useState } from "react";
import { createSynonymIndex, type SearchResult } from "@/lib/synonyms/index";
import synonymsJson from "@/lib/data/synonyms.json";
import type { SynonymDataset } from "@/lib/synonyms/types";

const dataset = synonymsJson as SynonymDataset;
const index = createSynonymIndex(dataset);

// same boundary characters as the compiler's tokenizer, so "the current word"
// here means the same thing "a term" means to compile()
const WORD_BOUNDARY = /[\s()"]/;

function findCurrentWordRange(text: string, caret: number) {
  let start = caret;
  while (start > 0 && !WORD_BOUNDARY.test(text[start - 1])) start--;
  let end = caret;
  while (end < text.length && !WORD_BOUNDARY.test(text[end])) end++;
  return { start, end };
}

export interface QueryEditorProps {
  value: string;
  onChange: (value: string) => void;
  onPick: (id: string) => void;
}

export function QueryEditor({ value, onChange, onPick }: QueryEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [wordRange, setWordRange] = useState<{ start: number; end: number } | null>(null);

  function updateSuggestions(text: string, caret: number) {
    const range = findCurrentWordRange(text, caret);
    const word = text.slice(range.start, range.end);

    if (!word.trim()) {
      setSuggestions([]);
      setWordRange(null);
      return;
    }

    const results = index.searchPrefix(word).slice(0, 8);
    setSuggestions(results);
    setWordRange(results.length > 0 ? range : null);
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    onChange(e.target.value);
    updateSuggestions(e.target.value, e.target.selectionStart ?? e.target.value.length);
  }

  function handleCaretMove(e: React.SyntheticEvent<HTMLTextAreaElement>) {
    updateSuggestions(value, e.currentTarget.selectionStart ?? 0);
  }

  function handlePick(result: SearchResult) {
    if (!wordRange) return;

    const before = value.slice(0, wordRange.start);
    const after = value.slice(wordRange.end);
    const next = `${before}${result.entry.canonical}${after}`;

    onChange(next);
    onPick(result.id);
    setSuggestions([]);
    setWordRange(null);

    requestAnimationFrame(() => {
      const caret = before.length + result.entry.canonical.length;
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(caret, caret);
    });
  }

  return (
    <div className="relative w-full max-w-2xl">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onClick={handleCaretMove}
        onKeyUp={handleCaretMove}
        rows={4}
        className="w-full rounded border border-zinc-300 p-3 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
        placeholder='Type a Boolean query, e.g. Software Engineer AND (React OR Vue)'
      />
      {suggestions.length > 0 && (
        <ul className="absolute left-0 top-full z-10 mt-1 w-full max-w-sm rounded border border-zinc-300 bg-white shadow dark:border-zinc-700 dark:bg-zinc-900">
          {suggestions.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="block w-full px-3 py-1.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handlePick(s)}
              >
                {s.entry.canonical}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
