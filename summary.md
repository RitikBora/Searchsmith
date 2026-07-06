# Boolean Builder — Summary

## 1. The agenda (what we're building)

A no-signup, client-side web tool where a recruiter types a search query in a
**Screener-style smart text editor** and gets, live:

- a **correct, synonym-expanded Boolean string** to paste into LinkedIn search, and
- a ready **Google X-ray URL** (needs no paid Recruiter seat).

Same spirit as the LinkedIn Post Formatter: one sharp workflow — type → copy →
done — no backend, no auth. The differentiator is the **synonym brain**, offered
inline as you type, with the human in control (you pick what expands).

**v1 goal is correctness, not breadth.** Ship a small, *excellent* tech dataset
and a demonstrably-correct compiler. The market-winning feature (related-role /
title-drift expansion) is curated in v1 but switched on right after — a wrong
synonym group costs more credibility than a missing one.

---

## 2. How it was earlier (the original research & rationale, in brief)

### The problem
Recruiters build Boolean strings by hand daily to source on LinkedIn (and via
Google X-ray). The documented pain:

- **Synonyms are manual and easy to miss** — you need 4–6 title variations per
  search ("Software Engineer" also needs *SDE, Developer, SWE*). **86% of
  recruiters struggle to find talent; 63% contact the wrong people**, largely over
  avoidable keyword gaps.
- **Titles drift** — "DevOps" fragments into *SRE, Platform Engineer, Cloud
  Engineer*; keyword lists go stale.
- **The existing tools are dumb or broken.**

### Competition & the wedge
Free incumbents: **Recruit'em / recruitin.net** (leader), Leonar, ProfileSpider,
X0PA, InterviewFlowAI, Enrichley, recruitRyte. Shared gaps we exploit:

1. **Broken syntax** — Recruit'em emits `Angular OR Typescript` without the
   required `(...)` brackets. The leader ships a correctness bug.
2. **No / bad synonym handling** — the #1 pain, unsolved (they group "analyst"
   with "data scientist").
3. **Title drift** isn't handled.
4. **One platform at a time.**
5. **Character caps & silent rewrites** that quietly change query meaning.

### Original differentiators
Accurate inline synonym expansion · always-valid syntax (bracket handling) · live
dual output (LinkedIn + X-ray) · no caps, no silent rewrites, no signup.

### Original data plan
Use open datasets **filtered to tech** — O*NET Alternate Titles, Stack Overflow
tags + GitHub topics, Lightcast/ESCO Open Skills — plus a small hand-curated layer
for abbreviations and geo aliases; LLM-assisted expansion later.

### Verdict (unchanged)
A real, daily, documented pain with a genuine unmet need — worth building as a
**portfolio piece + modest-traction tool**, *only if the synonym engine is the
star.* A plain field→string builder loses to Recruit'em on day one.

---

## 3. Our conversation (the decisions that changed the plan, and why)

A grilling pass walked the design tree and resolved these. Each entry is a
**decision + the reasoning**.

### 3.1 The synonym dataset must be hand-curated, and it moves early
**Why:** O*NET groups titles by **SOC occupation code, not by title synonymy.**
Verified against the real O*NET "Software Developers" (15-1252.00) entry, which
lumps *DevOps Engineer, Infrastructure Engineer, Software Architect, Systems
Engineer* together with Software Engineer. Expanding from that reproduces the
exact "analyst = data scientist" failure — and it's *also* too narrow (true
synonyms live under different SOC codes). Mechanical "filter O*NET → JSON" can't
be the star.
**Decision:** curate ~40–60 tech concepts **by hand**, grouped by title synonymy,
to an *accept-without-trim ≥90%* bar. O*NET/SO/Lightcast are candidate hints only;
the extraction scripts are demoted to a later coverage-widener.

### 3.2 Two tiers of "synonym", only one live in v1
**Why:** `SWE = Software Engineer` (interchangeable) is a different kind of thing
from `DevOps → SRE / Platform Engineer` (related but distinct — sometimes wanted,
sometimes pollutes). Flattening them reintroduces the failure we just fixed.
**Decision:** schema separates `abbreviations` + `variants` (safe, default-on)
from `related` (opt-in). **v1 ships abbreviations + variants only**; `related` is
curated but dormant so turning it on later is zero rework. The "Expand synonyms"
toggle is effectively the master expansion switch in v1.
**Honest caveat:** abbreviations are the *least* differentiating tier. v1 is a
correctness milestone; `related` (v1.1) is what makes the "knows your synonyms"
pitch true.

### 3.3 Boolean ordering is not a ranking lever
**Why:** LinkedIn/Google read an OR-group as an unordered set and rank by their
own relevance algorithms. You cannot make exact matches surface first by ordering
the string.
**Decision:** the only real levers are *which terms are in the string* (the
toggle) and the *AND/OR structure the recruiter typed*. Order inside a group is
cosmetic (kept exact→abbrev for human readability only).

### 3.4 Expansion is pick-gated and compile-time; the input stays clean
**Why:** injecting OR-groups into the editor ("spoiling" the text) drags in
caret-management complexity and isn't wanted. Auto-expanding everything in the
dataset over-reaches.
**Decision:** expand **only concepts the recruiter picks from the dropdown.**
Picking (a) completes the text to the canonical term and (b) marks the concept;
the expansion appears in the **read-only output**, not the input. Typed-but-
unpicked terms pass through verbatim. This also *dissolves the fuzzy-matching
problem* — a pick names the exact entry, so compile-time matching is trivial.

### 3.5 Source of truth = rawText + pickedConcepts
**Why:** since expansion isn't baked into the text, two identical-looking texts
can differ (picked vs. hand-typed).
**Decision:** persist `{ name, rawText, pickedConcepts, timestamp }`; share =
base64 of `rawText + pickedConcepts`. Expansion is always recomputed from the
dataset, never stored (no drift). Toggle prefs are separate/local. Picked concepts
stored as canonical strings and re-matched at compile time → graceful no-op if the
recruiter edits a concept away.

### 3.6 Bidirectional lookup via a flat many-to-many index
**Why:** typing `SDE` should surface the same group as typing "Software Engineer".
**Decision:** index every surface form (`canonical + surfaceForms + abbreviations
+ variants`) → entry. Ambiguous keys like `PM` naturally return multiple hits →
the dropdown shows all three (Product/Project/Program Manager) and the recruiter
picks; the `ambiguous` flag is just a display hint. Pick normalizes text to
`canonical`.

### 3.7 No fields / no special-casing in v1 (location & remote)
**Why:** LinkedIn location is a native facet, not a keyword; special-case routing
is real plumbing.
**Decision:** location and Remote are **ordinary terms**. Great on X-ray (geo
aliases ride the normal dictionary). On LinkedIn the city lands as a weak keyword
match — "fine but suboptimal, use the facet manually" — a documented v1
limitation. Keeps the "flat dictionary, no fields" model pure.

### 3.8 The "never rewrite" vs "always-valid" tension, resolved
**Why:** `React OR Vue AND Senior` reads as `React OR (Vue AND Senior)` by
precedence — probably not what the recruiter meant. Passing through ships a silent
logic error; auto-fixing is the silent rewrite we swore off.
**Decision:** never alter the recruiter's operators/terms. On precedence
ambiguity, **warn + offer a one-click bracket fix** (never auto-apply), showing
how the engines will read it. Auto-bracket only *our own* inserted OR-groups.
Dedupe only within a group.

### 3.9 LinkedIn's ~500-char limit is real; make it a feature
**Why:** LinkedIn free search caps Boolean strings at ~500 chars — and synonym
expansion is exactly what blows past it. Silent truncation by LinkedIn is worse
than the caps we criticize.
**Decision:** no running character counter (recruiters don't think in chars).
A **reactive, binary, plain-language warning** appears only when over the limit,
tied to the fix: turn off expansion, or **use the Google X-ray URL (no limit)** —
positioning X-ray as the overflow escape valve.

### 3.10 Editor tech: plain textarea, not contenteditable
**Why:** `contenteditable` + live styling + caret-anchored dropdown is a
well-known time sink that competes with the synonym work (where the value is).
**Decision:** plain `<textarea>` + a floating autocomplete dropdown
(fixed-position first, caret-anchored later). Autocomplete is **core** — it's the
only expansion trigger. Inline bracket coloring lives in the output panel for v1;
graduate to CodeMirror 6 later only if in-field feel demands it.

### 3.11 Repositioned honesty
Not "no caps" (we can't remove LinkedIn's limit) but **"we show you the limit and
the controls to stay under it — instead of silently overflowing like the
others."** The pitch leads with the synonym engine once `related` is on, not
"another Boolean builder."

---

## Sources
- https://www.onetonline.org/link/summary/15-1252.00 (O*NET groups by occupation, not synonymy — verified)
- https://www.onetcenter.org/reports/AltTitles.html (O*NET Alternate Titles procedures)
- https://www.linkedin.com/help/linkedin/answer/a524411/boolean-query-limitations (LinkedIn boolean limits)
- https://www.herohunt.ai/blog/recruitem-boolean-x-ray-search/ (Recruit'em limitations: brackets, one-platform)
- https://www.aihr.com/blog/boolean-search-in-recruitment/ (synonym pain, 86%/63% stats)
- https://recruiterflow.com/blog/boolean-search-in-recruitment/ (title drift, manual effort)
- https://www.pin.com/blog/boolean-search-recruiters/ (char caps, silent rewrites, bad synonyms)
- https://recruitin.net/ (Recruit'em, the incumbent)
- https://www.onetcenter.org/database.html (O*NET database)
- https://esco.ec.europa.eu/ (ESCO occupations/skills with alt labels)
