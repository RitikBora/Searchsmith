# Boolean Builder — Dev Plan

Text-first (Screener-style) recruiter Boolean/X-ray search tool. Client-side, no
backend, no DB for v1. See `summary.md` for agenda, background, and the full
decision log.

**How to read this plan:** every phase ends in a **Validate** step you can
literally run and check. Don't move to the next phase until the current one's
validation passes. Phases 0–6 = working demoable tool. 7–8 = shippable v1.
9 = growth (and the *real* differentiator).

---

## Locked decisions (the ground rules)

- **UX:** text-primary smart editor; the recruiter types their own AND/OR/NOT.
  We assist, we never silently rewrite their operators or terms.
- **Expansion is pick-gated + compile-time.** Only concepts explicitly chosen
  from the autocomplete dropdown expand. Typed-but-unpicked text passes through
  verbatim. On pick, the text completes to the canonical term and the concept is
  marked; expansion renders in the **read-only output**, never injected into the
  input.
- **Source of truth = `rawText` + `pickedConcepts` set.** Expansion is always
  recomputed from the dataset, never stored.
- **Dataset is hand-curated** (~40–60 tech concepts), grouped by *title
  synonymy*, not by O*NET's SOC-occupation axis. O*NET/SO/Lightcast are candidate
  hints only.
- **Two tiers, one live in v1:** `abbreviations` + `variants` expand (one
  "Expand synonyms" toggle, default on). `related` is curated but dormant — the
  v1.1 fast-follow that makes the pitch true.
- **No fields / no special cases in v1.** Location and Remote are ordinary terms.
- **Correctness line:** never alter recruiter operators/terms; warn +
  one-click-offer (never auto-apply) on precedence ambiguity; auto-bracket only
  our own inserted OR-groups; dedupe only *within* a group.
- **LinkedIn ~500-char free limit is real** — reactive binary warning + X-ray
  URL as the overflow escape valve.
- **Editor = plain `<textarea>` + floating dropdown** (no `contenteditable`).
- **Barebone UI only** — no fancy/custom design; shadcn defaults + minimal
  styling. Effort goes to the engine + compiler correctness, not chrome. The
  engine (Phases 0–4) is built and test-validated **headless** before any UI.
- **Stack:** Next.js + TS + Tailwind + shadcn; static export; Vitest.
- **Outputs:** LinkedIn Boolean string + Google X-ray URL.

---

## Phase 0 — Project init
- Scaffold Next.js + TS + Tailwind + shadcn; configure static export.
- Add Vitest + a trivial passing test.
- Folder skeleton:
  ```
  src/
    lib/
      compiler/     # tokenize + emit LinkedIn string + X-ray URL
      synonyms/     # dataset loader, index, expand()
      data/         # synonyms.json (hand-curated)
    components/     # editor, output panel, saved list
    app/            # page
  scripts/          # (later) dataset candidate-extraction helpers
  ```
- **Validate:** `npm run dev` boots and the page loads in the browser;
  `npm test` runs and the trivial test passes.

## Phase 1 — Query compiler (pure, test-driven)
- Tokenize a typed Boolean query into concept spans / operators / groups
  (concept boundaries = operators + brackets).
- Emit **LinkedIn string** (normalized text) and **Google X-ray URL**
  (`site:linkedin.com/in/ <query>`, `NOT` → `-`).
- Quote multi-word phrases; normalize whitespace; dedupe within a group.
- **Validate:** `npm test` — unit tests green for quoting, nested brackets, NOT,
  AND/OR mixing, empty input, and location-as-keyword in the X-ray URL.

## Phase 2 — Bracket validation + precedence detection
- Detect unbalanced parentheses/quotes and return positions (for later UI
  highlight); auto-close on demand (additive only — completes, never rebalances
  meaning).
- Detect mixed AND/OR at the same bracket level (precedence ambiguity, e.g.
  `React OR Vue AND Senior`) and report how the engines will read it.
- **Validate:** `npm test` — for a fixed set of good/bad inputs the validator
  returns correct balanced/positions AND flags the precedence-ambiguous ones with
  the interpreted grouping.

## Phase 3 — Synonym dataset (hand-curated — the hard one)
- Hand-curate ~40–60 top tech concepts (titles + skills + a few geo aliases) into
  `synonyms.json`. Schema per entry:
  ```jsonc
  {
    "software-engineer": {
      "canonical": "Software Engineer",
      "category": "title",                     // title | skill | geo (display only)
      "surfaceForms": ["software engineer", "sw engineer", "s/w engineer"],
      "abbreviations": ["SWE", "SDE"],         // default-ON expansion
      "variants": ["Software Developer", "Programmer"],
      "related": ["Backend Engineer", "Full Stack Engineer"], // curated, DORMANT in v1
      "ambiguous": false
    }
  }
  ```
- Seed candidates from O*NET/SO/Lightcast but make the **inclusion +
  variant-vs-related split by hand.** Quality gate: a recruiter would accept every
  member of the live expansion (`canonical + variants + abbreviations`) without
  trimming ≥90% of the time.
- **Validate:** a schema/lint test passes (valid shape, unique ids, no empty
  groups, `related` present but never emitted) **and** a manual eyeball checklist
  is signed off (each group read once against the accept-without-trim bar).

## Phase 4 — Lookup index + expand()
- Build a flat **many-to-many** index: every surface form
  (`canonical + surfaceForms + abbreviations + variants`) → entry id.
- `expand(entry, { abbreviations })` → deduped, quoted OR-group.
- Prefix-search over the index for autocomplete ranking.
- **Validate:** `npm test` — typing `SDE` resolves the `software-engineer` group;
  `PM` returns multiple hits (ambiguous); `expand()` includes/excludes
  abbreviations by toggle; prefix `soft` returns ranked matches.

## Phase 5 — Smart textarea + autocomplete dropdown (barebone UI)
- Plain `<textarea>` for the raw query. Floating suggestion dropdown
  (fixed-position first; caret-anchored later) fed by the prefix index.
- On pick: complete the text to `canonical` and register the concept.
- **Validate:** run the app — typing `Soft` shows a ranked dropdown; picking
  "Software Engineer" completes the word to the canonical form in the field.

## Phase 6 — Pick-gated expansion + live dual output
- Compile-time expansion of **picked concepts only**; unpicked text passes
  through. Live **read-only** output panel: LinkedIn string + Google X-ray URL.
- "Expand synonyms" toggle (default on). One-click copy (string) + open (X-ray).
- Surface the precedence warning and the ~500-char LinkedIn overflow warning
  (binary, reactive) with the X-ray URL positioned as the escape valve.
- **Validate:** run the app end-to-end — pick "Software Engineer", type
  ` AND React` (React unpicked) → LinkedIn output shows the expanded SE OR-group
  AND'd with bare `React`; toggle off → collapses to `"Software Engineer"`; force
  a long query → overflow warning appears and points to the X-ray URL.

## Phase 7 — Persistence & sharing
- localStorage saved searches: `{ name, rawText, pickedConcepts, timestamp }`
  (last ~10, nameable, optional pin). Toggle prefs stored separately/local.
- URL-hash share: base64 of `rawText + pickedConcepts`; rebuilds state on load.
- **Validate:** save a search, reload the page → raw text + picked concepts
  restore and the output recompiles identically; open the share link in a fresh
  browser profile → the same query and outputs reconstruct.

## Phase 8 — Helpers & polish
- 3 starter templates as prefilled **raw-text** queries (Senior React Dev /
  DevOps-SRE / Full-stack). Ambiguous-term display tag (e.g. `PM` → "choose").
  Empty/error states; basic styling pass.
- **Validate:** run the app — clicking a template populates the query and both
  outputs; typing `PM` shows the ambiguous tag with all matching options.

## Phase 9 — Later (out of v1 scope)
- **Turn on the `related` tier** (data already curated) — the actual
  differentiator; per-term opt-in chips.
- GitHub / X / Stack Overflow X-ray adapters (one per platform).
- One serverless Next.js route for LLM expansion of unknown terms.
- Widen dataset filter beyond tech; caret-anchored dropdown; inline bracket
  coloring (CodeMirror 6) if the in-field feel demands it.

---

**Milestones:** 0–6 = working demoable tool · 7–8 = shippable v1 ·
9 = growth + the differentiator (`related`).
