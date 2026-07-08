"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createSynonymIndex, type SearchResult } from "@/lib/synonyms/index";
import synonymsJson from "@/lib/data/synonyms.json";
import type { SynonymDataset } from "@/lib/synonyms/types";
import { Badge } from "@/components/ui/Badge";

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
  const [focused, setFocused] = useState(false);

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
    <div className="relative w-full">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onClick={handleCaretMove}
        onKeyUp={handleCaretMove}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setSuggestions([]);
          setWordRange(null);
        }}
        rows={5}
        spellCheck={false}
        className="w-full box-border rounded-[var(--radius-md)] p-[12px_14px] text-[13.5px] leading-[1.6] outline-none transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out)] resize-y font-[family-name:var(--font-mono)] text-[var(--ink-900)] bg-[var(--paper-50)]"
        style={{
          border: `1px solid ${focused ? "var(--color-accent)" : "var(--border-default)"}`,
          boxShadow: focused ? "0 0 0 3px rgba(127,119,221,0.22)" : "none",
        }}
        placeholder='Type a Boolean query, e.g. Software Engineer AND (React OR Vue)'
      />
      {suggestions.length > 0 && (
        <ul
          className="absolute left-0 top-full z-10 mt-[var(--space-1)] w-full max-w-sm overflow-hidden rounded-[var(--radius-md)] bg-[var(--surface-card)]"
          style={{ border: "1px solid var(--border-default)", boxShadow: "var(--shadow-md)" }}
        >
          {suggestions.some((s) => s.entry.ambiguous) && (
            <li
              className="px-[var(--space-3)] py-[var(--space-1)] text-[var(--text-xs)] text-[var(--text-muted)]"
              style={{ borderBottom: "1px solid var(--border-default)" }}
            >
              Multiple meanings — choose one:
            </li>
          )}
          {suggestions.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="flex w-full items-center justify-between px-[var(--space-3)] py-[6px] text-left text-[var(--text-base)] text-[var(--text-body)] transition-colors duration-150 ease-[var(--ease-out)] hover:bg-[var(--surface-tint)]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handlePick(s)}
              >
                <span>{s.entry.canonical}</span>
                {s.entry.ambiguous && (
                  <Badge tone="accent" size="sm">
                    choose
                  </Badge>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
