"use client";

import { useEffect, useMemo, useState } from "react";
import { QueryEditor } from "@/components/QueryEditor";
import { OutputPanel } from "@/components/OutputPanel";
import { SavedSearches } from "@/components/SavedSearches";
import { buildQuery } from "@/lib/buildQuery";
import synonymsJson from "@/lib/data/synonyms.json";
import type { SynonymDataset } from "@/lib/synonyms/types";
import {
  deleteSearch,
  loadSavedSearches,
  saveSearch,
  togglePin,
  type SavedSearch,
} from "@/lib/savedSearches";
import { loadExpandSynonymsPref, saveExpandSynonymsPref } from "@/lib/prefs";
import { buildShareUrl, parseShareHash } from "@/lib/shareLink";
import { autoCloseBrackets } from "@/lib/compiler/brackets";
import { TEMPLATES } from "@/lib/templates";

const dataset = synonymsJson as SynonymDataset;

export default function Home() {
  const [query, setQuery] = useState("");
  const [pickedConcepts, setPickedConcepts] = useState<Set<string>>(new Set());
  const [expandSynonyms, setExpandSynonyms] = useState(true);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [saveName, setSaveName] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // runs once on mount: a shared link takes priority over the stored prefs
  useEffect(() => {
    const shared = parseShareHash(window.location.hash);
    if (shared) {
      setQuery(shared.rawText);
      setPickedConcepts(new Set(shared.pickedConcepts));
    }
    setExpandSynonyms(loadExpandSynonymsPref(window.localStorage));
    setSavedSearches(loadSavedSearches(window.localStorage));
    setHydrated(true);
  }, []);

  // skip the very first render so we don't immediately overwrite the
  // just-loaded pref with its own default value
  useEffect(() => {
    if (!hydrated) return;
    saveExpandSynonymsPref(window.localStorage, expandSynonyms);
  }, [expandSynonyms, hydrated]);

  const result = useMemo(
    () => buildQuery({ rawText: query, pickedConcepts, dataset, expandSynonyms }),
    [query, pickedConcepts, expandSynonyms]
  );

  function handleSave() {
    if (!saveName.trim()) return;
    const next = saveSearch(window.localStorage, {
      name: saveName.trim(),
      rawText: query,
      pickedConcepts: Array.from(pickedConcepts),
    });
    setSavedSearches(next);
    setSaveName("");
  }

  function handleLoad(search: SavedSearch) {
    setQuery(search.rawText);
    setPickedConcepts(new Set(search.pickedConcepts));
  }

  function handleDelete(id: string) {
    setSavedSearches(deleteSearch(window.localStorage, id));
  }

  function handleTogglePin(id: string) {
    setSavedSearches(togglePin(window.localStorage, id));
  }

  function handleShare() {
    const url = buildShareUrl(window.location.origin, window.location.pathname, {
      rawText: query,
      pickedConcepts: Array.from(pickedConcepts),
    });
    navigator.clipboard.writeText(url);
  }

  function handleFixBrackets() {
    setQuery((prev) => autoCloseBrackets(prev));
  }

  return (
    <main className="flex min-h-screen flex-col items-center gap-4 p-8">
      <h1 className="text-xl font-semibold">Boolean Builder</h1>

      <div className="flex w-full max-w-2xl gap-2">
        {TEMPLATES.map((template) => (
          <button
            key={template.label}
            type="button"
            onClick={() => {
              setQuery(template.rawText);
              setPickedConcepts(new Set(template.pickedConcepts));
            }}
            className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          >
            {template.label}
          </button>
        ))}
      </div>

      <QueryEditor
        value={query}
        onChange={setQuery}
        onPick={(id) =>
          setPickedConcepts((prev) => {
            const next = new Set(prev);
            next.add(id);
            return next;
          })
        }
      />

      <div className="flex w-full max-w-2xl items-center justify-between">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={expandSynonyms}
            onChange={(e) => setExpandSynonyms(e.target.checked)}
          />
          Expand synonyms
        </label>
        <button
          type="button"
          onClick={handleShare}
          className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
        >
          Copy share link
        </button>
      </div>

      <OutputPanel
        rawText={query}
        linkedin={result.linkedin}
        xrayUrl={result.xrayUrl}
        precedenceIssues={result.precedenceIssues}
        overLinkedInLimit={result.overLinkedInLimit}
        bracketReport={result.bracketReport}
        onFixBrackets={handleFixBrackets}
      />

      <div className="flex w-full max-w-2xl gap-2">
        <input
          type="text"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="Name this search"
          className="flex-1 rounded border border-zinc-300 px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="button"
          onClick={handleSave}
          className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
        >
          Save
        </button>
      </div>

      <SavedSearches
        searches={savedSearches}
        onLoad={handleLoad}
        onDelete={handleDelete}
        onTogglePin={handleTogglePin}
      />
    </main>
  );
}
