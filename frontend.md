# Frontend revamp — SearchSmith Design System

Source: Claude Design project "SearchSmith Design System" (projectId `4582ee8f-7ce8-4e48-9b7a-54cf5bf7c3a1`), pulled via `DesignSync`.

Design language: indigo/periwinkle "precision-tech" — Space Grotesk (display) + Inter (body), cards + buttons as the two primitives, soft cool-tinted shadows, 14/10/6px radii + pill, hover-lift on cards, 0.97 press-scale on buttons, periwinkle focus ring. No emoji; Lucide-style inline SVG icons (no icon set was supplied by the DS).

This supersedes an earlier, abandoned port of a different/renamed Claude Design project ("Boolean Builder Design System") that was never wired into `page.tsx`; those files were deleted and replaced at the same paths.

## Tasks

- [x] Port DS tokens into `src/styles/design-system/`
      `tokens/{colors,typography,spacing}.css` + `styles.css` barrel. `typography.css` points `--font-display`/`--font-body` at `next/font/google`-generated CSS variables instead of the DS's Google Fonts CDN `@import` — self-hosted, no external request, no CLS (see `layout.tsx`).
- [x] Wire tokens into `globals.css` and `layout.tsx`
      Import design-system `styles.css` before `tailwindcss`; load Space Grotesk + Inter via `next/font/google`; set metadata title/description to SearchSmith brand copy; point favicon at the new `app-icon.svg` mark.
- [x] New app icon
      `public/app-icon.svg` — indigo rounded-square with the `search-check` glyph (the DS's documented placeholder mark; no real logo was supplied).
- [x] Port DS core primitives into `src/components/ui/`
      `Button.tsx`, `Card.tsx`, `Badge.tsx`, `Input.tsx` — faithful TSX ports typed from the DS `.d.ts` files (inline-style approach, matching how the DS's own components are authored — tokens are plain CSS vars, not a Tailwind theme). `Icon.tsx` — inline-SVG Lucide-geometry helper with the glyph set actually used (`search-check`, `bolt`, `copy`, `check`, `x`, `alert`, `sparkles`, `bookmark`, `link`).
- [x] Restyle `QueryEditor`
      DS mono-field border/focus-ring styling (hand-styled — the caret-tracking logic needs a raw `<textarea>`, can't use the `Input` primitive directly); suggestion popover restyled as a card-like dropdown with a `Badge` "choose" tag for ambiguous synonym entries.
- [x] Restyle `OutputPanel`
      Wrapped in `Card`; bracket-error/precedence/over-limit banners restyled with danger/warning tone tokens + `x`/`alert` icons; LinkedIn/X-ray fields restyled with mono text blocks + `Button` copy actions using the DS's copy→check 1.6s confirm pattern.
- [x] Restyle `SavedSearches`
      Interactive `Card` grid (hover-lift) — name, pinned `Badge`, ghost pin/delete buttons.
- [x] Restyle `page.tsx` layout
      Sticky/blurred header (mark + wordmark only — dropped the DS reference kit's marketing nav and Sign-in/Start-free CTAs since this is a single-tool product with no auth or extra routes), hero (badge + headline + subhead), template chips as outline buttons, workspace card (editor + expand-synonyms toggle + share-link button), output card, save-search row, saved-searches grid, minimal footer.
      Deliberately skipped the DS reference kit's fake tag-chip "Build from fields" section — it would duplicate the real synonym-autocomplete editor with a less capable mock.
- [x] Verify
      `npm run lint`, `npm test`, `npm run build`, then drove the app with a scripted headless-Chromium session (Playwright) against `npm run dev`.
      - lint: pre-existing `set-state-in-effect` warning in `page.tsx` (confirmed present on the original, pre-revamp code too — unrelated to this pass), otherwise clean
      - test: 72/72 passing
      - build: clean, no warnings
      - browser: verified template loading, synonym-autocomplete suggestions + ambiguous "choose" badge, bracket-error banner (rust/danger) + Fix button, precedence warning (amber), copy-to-clipboard confirm state, share-link copy confirm, save/pin/delete, hover-lift and press-scale — zero console errors other than a clipboard-write permission block that's specific to the unattended headless context (real browsers allow it on a user click)

## Notes / constraints

- Tailwind's default spacing scale (4px unit) already matches the DS's 4/8/12/16/24/32/48/64 scale — reused Tailwind spacing utilities directly for layout gaps/padding.
- DS colors/radii/typography/shadows are plain CSS custom properties (not Tailwind `@theme` tokens) — referenced via arbitrary-value classes (e.g. `bg-[var(--surface-card)]`) or inline styles, matching how the DS's own components are written.
- Gotcha hit during verification: a Turbopack dev-server cache from before the `globals.css` edit kept serving a stale bundle (old fallback tokens, no design-system import) even after restarting `next dev` — a `.next` cache clear + hard restart fixed it. Worth remembering if a future styling change "doesn't show up" in dev.
- No compiler/AST changes — this is a visual revamp only, all existing logic (`buildQuery`, synonym engine, saved searches, share links, prefs) is untouched.
