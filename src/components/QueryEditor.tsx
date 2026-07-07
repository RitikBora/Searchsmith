"use client";

import { useLayoutEffect, useRef, useState } from "react";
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
  const pendingCaretRef = useRef<number | null>(null);
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [wordRange, setWordRange] = useState<{ start: number; end: number } | null>(null);

  // runs synchronously in the same commit as the value update — no frame
  // gap where a fast typist's next keystroke could race the caret move
  useLayoutEffect(() => {
    if (pendingCaretRef.current === null) return;
    const caret = pendingCaretRef.current;
    pendingCaretRef.current = null;
    textareaRef.current?.setSelectionRange(caret, caret);
  }, [value]);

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

    pendingCaretRef.current = before.length + result.entry.canonical.length;
    onChange(next);
    onPick(result.id);
    setSuggestions([]);
    setWordRange(null);
    textareaRef.current?.focus();
  }

  return (
    <div className="relative w-full max-w-2xl">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onClick={handleCaretMove}
        onKeyUp={handleCaretMove}
        onBlur={() => {
          setSuggestions([]);
          setWordRange(null);
        }}
        rows={4}
        className="w-full rounded border border-zinc-300 p-3 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
        placeholder='Type a Boolean query, e.g. Software Engineer AND (React OR Vue)'
      />
      {suggestions.length > 0 && (
        <ul className="absolute left-0 top-full z-10 mt-1 w-full max-w-sm rounded border border-zinc-300 bg-white shadow dark:border-zinc-700 dark:bg-zinc-900">
          {suggestions.some((s) => s.entry.ambiguous) && (
            <li className="border-b border-zinc-200 px-3 py-1 text-xs text-zinc-500 dark:border-zinc-700">
              Multiple meanings — choose one:
            </li>
          )}
          {suggestions.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handlePick(s)}
              >
                <span>{s.entry.canonical}</span>
                {s.entry.ambiguous && (
                  <span className="shrink-0 rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] uppercase text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                    choose
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
