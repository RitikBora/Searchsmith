"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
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
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const dataset = synonymsJson as SynonymDataset;

function Header() {
  return (
    <header
      className="sticky top-0 z-10 flex items-center gap-[10px] px-[var(--space-6)] py-[var(--space-4)]"
      style={{
        borderBottom: "1px solid var(--border-default)",
        background: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(8px)",
      }}
    >
      <motion.span
        className="flex h-8 w-8 items-center justify-center rounded-[9px] text-white"
        style={{ background: "var(--indigo-700)" }}
        whileHover={{ scale: 1.05, rotate: 12 }}
        transition={{ type: "spring", stiffness: 400, damping: 40 }}
      >
        <Icon name="search-check" size={19} stroke={2.2} />
      </motion.span>
      <span
        className="text-[20px] font-[var(--weight-bold)] tracking-[var(--tracking-tight)] text-[var(--ink-900)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Search<span style={{ color: "var(--indigo-700)" }}>Smith</span>
      </span>
    </header>
  );
}

const FADE_UP = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};
// The DS's own --ease-out / --dur-base tokens (see guidelines/motion.card.html),
// not an arbitrary curve — keeps hero motion in the same "fast/base" vocabulary
// as every other DS animation instead of introducing a third easing.
const HERO_EASE = [0.22, 1, 0.36, 1] as const;
const HERO_DURATION = 0.25;

function Hero() {
  return (
    <section className="mx-auto max-w-[760px] px-[var(--space-5)] pb-[36px] pt-[56px] text-center">
      <Badge tone="accent">
        <Icon name="sparkles" size={12} /> Boolean, corrected
      </Badge>
      <motion.h1
        {...FADE_UP}
        transition={{ duration: HERO_DURATION, ease: HERO_EASE }}
        className="mt-[18px] text-[46px] font-[var(--weight-bold)] leading-[1.05] tracking-[-0.025em] text-[var(--ink-900)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Stop fighting
        <br />
        <span className="relative inline-block">
          <span
            aria-hidden
            className="absolute -inset-2 rounded-2xl opacity-70 blur-2xl"
            style={{ background: "var(--periwinkle-200)" }}
          />
          <span className="relative" style={{ color: "var(--indigo-700)" }}>
            parentheses.
          </span>
        </span>
      </motion.h1>
      <motion.p
        {...FADE_UP}
        transition={{ duration: HERO_DURATION, ease: HERO_EASE, delay: 0.08 }}
        className="mx-auto mt-[16px] max-w-[520px] text-[17px] leading-[1.55] text-[var(--text-muted)]"
      >
        SearchSmith lints your Boolean, expands it with synonyms, and hands you back a clean
        string for LinkedIn or Google X-ray — no syntax errors, no guessing.
      </motion.p>
    </section>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [pickedConcepts, setPickedConcepts] = useState<Set<string>>(new Set());
  const [expandSynonyms, setExpandSynonyms] = useState(true);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [saveName, setSaveName] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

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
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1600);
  }

  function handleFixBrackets() {
    setQuery((prev) => autoCloseBrackets(prev));
  }

  return (
    <main className="flex min-h-screen flex-col">
      <Header />
      <Hero />

      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-[var(--space-7)] px-[var(--space-6)] pb-[72px]">
        <div className="flex flex-wrap gap-[var(--space-2)]">
          {TEMPLATES.map((template) => (
            <Button
              key={template.label}
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery(template.rawText);
                setPickedConcepts(new Set(template.pickedConcepts));
              }}
            >
              {template.label}
            </Button>
          ))}
        </div>

        <Card padding="20px">
          <div className="mb-[var(--space-3)] flex items-center justify-between">
            <span
              className="text-[15px] font-[var(--weight-semibold)] text-[var(--ink-900)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Paste your Boolean
            </span>
            <Badge tone="neutral">Recruiter string</Badge>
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
          <div className="mt-[var(--space-4)] flex items-center justify-between">
            <label className="flex items-center gap-[var(--space-2)] text-[var(--text-sm)] text-[var(--text-body)]">
              <input
                type="checkbox"
                checked={expandSynonyms}
                onChange={(e) => setExpandSynonyms(e.target.checked)}
                style={{ accentColor: "var(--color-primary)" }}
              />
              Expand synonyms
            </label>
            <Button
              variant={shareCopied ? "secondary" : "ghost"}
              size="sm"
              onClick={handleShare}
              iconLeft={<Icon name={shareCopied ? "check" : "link"} size={15} />}
            >
              {shareCopied ? "Link copied" : "Copy share link"}
            </Button>
          </div>
        </Card>

        <OutputPanel
          rawText={query}
          linkedin={result.linkedin}
          xrayUrl={result.xrayUrl}
          precedenceIssues={result.precedenceIssues}
          overLinkedInLimit={result.overLinkedInLimit}
          bracketReport={result.bracketReport}
          onFixBrackets={handleFixBrackets}
        />

        <div className="flex gap-[var(--space-2)]">
          <input
            type="text"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Name this search"
            className="flex-1 rounded-[var(--radius-md)] px-[12px] py-[10px] text-[var(--text-base)] text-[var(--text-body)] outline-none"
            style={{ border: "1px solid var(--border-default)", background: "var(--surface-card)" }}
          />
          <Button variant="primary" onClick={handleSave}>
            Save
          </Button>
        </div>

        <div>
          <div className="mb-[var(--space-4)] flex items-center gap-[var(--space-2)]">
            <span style={{ color: "var(--indigo-700)" }}>
              <Icon name="bookmark" size={18} />
            </span>
            <span
              className="text-[16px] font-[var(--weight-semibold)] text-[var(--ink-900)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Saved searches
            </span>
          </div>
          <SavedSearches
            searches={savedSearches}
            onLoad={handleLoad}
            onDelete={handleDelete}
            onTogglePin={handleTogglePin}
          />
        </div>
      </div>

      <footer
        className="mt-auto px-[var(--space-6)] py-[var(--space-5)] text-center text-[var(--text-xs)] text-[var(--text-muted)]"
        style={{ borderTop: "1px solid var(--border-default)" }}
      >
        SearchSmith — Boolean, corrected.
      </footer>
    </main>
  );
}
