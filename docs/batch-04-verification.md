# BATCH-04 Verification — XSS Battery (placement assertions) · Axe Pass · Perf Probe

**Date:** 2026-10-27 · **Scope:** BATCH-04 (Optional) of `.full-review.md` §13 — closes §14 gaps
"XSS placement coverage", "perf probe", plus an axe-core pass. No product code changed.

## Method & environment

- **Playwright** (`playwright-core` 1.64.0) driving **headless Chromium 156.0.8078.4** —
  explicit `executablePath` under `/tmp/pw-browsers` (`chrome-headless-shell`), launch arg
  `--no-sandbox`, all probe artifacts in `/tmp/rbm-b4`, **deleted after the run**.
- Served the production build (`dist/`) from an ephemeral localhost static server (SPA fallback).
- Fresh browser profile per run (IndexedDB empty → 8 seeded demo recipes).
- **axe-core** injected into the live page (`axe.run(document)`), per page.
- Static source check: `grep` for `v-html|innerHTML|dangerously` across `src/` → **0 sinks**
  (Vue text interpolation escaping is the only render path for user content).

## 1. XSS battery — full placement assertions (13 checks, all PASS)

Six distinct payloads, one per surface, each carrying a unique execution marker
(`window.__xss_*` / `window.__xss`); saved through the real **New Recipe** flow and observed on
every render surface after the IndexedDB round-trip:

| Surface | Payload | Placement assertion | Result |
|---|---|---|---|
| Title (`#recipe-title`) | `<img src=x onerror="window.__xss_title=1">` | literal in edit-form value; literal text in feed card `h3` (2 responsive variants); literal in body text | **PASS** |
| Description | `<svg onload="window.__xss_desc=1"></svg>` | literal in edit-form value | **PASS** |
| Ingredient name | `"><script>window.__xss_ing=1</script>` | literal in edit-form value; literal in detail lightbox text | **PASS** |
| Step text | `<iframe srcdoc="<script>parent.__xss_step=1</script>"></iframe>` | literal in edit-form value; literal in detail lightbox text | **PASS** |
| Tag (`#recipe-tags`) | `<svg onload=__xss=1>` (≤24-char tag limit) | literal in edit-form tag chip; literal in detail lightbox | **PASS** |
| Search (`#recipe-search`) | `<img src=x onerror="window.__xss_search=1">` | literal in input value; searching the title literal finds the payload recipe | **PASS** |

**Non-execution (verified on the search page and again with the payload recipe rendered on the
feed):** no `window.__xss*` flags set · zero `img[onerror]` / `svg[onload]` / `iframe` /
`[onclick]` elements · inline `<script>` set identical to the pre-payload baseline (the app's
own theme bootstrap in `index.html`; nothing payload-derived) · zero `dialog` events.

This closes the §14 gap (`literal: false` in the original audit): **payload placement is now
confirmed on all render surfaces** — content demonstrably reaches the DOM as escaped text and
executes nowhere.

## 2. Axe pass (axe-core, 3 pages — all PASS)

| Page | critical/serious | minor/moderate |
|---|---|---|
| Feed (`/`, incl. payload recipe rendered) | **0 — clean** | none |
| Create (`/create`) | **0** | `heading-order` (moderate ×1) |
| Edit (`/edit/:id`) | **0** | `heading-order` (moderate ×1) |

Zero serious/critical violations everywhere; the single moderate `heading-order` is a cosmetic
heading-hierarchy skip, consistent with the a11y sweep cleaned in BATCH-03 (its scope was
names/targets, and both are axe-clean here).

## 3. Perf probe (production build, 1280×800 headless)

| Metric | Value |
|---|---|
| DOMContentLoaded / load | 9 ms / 11 ms |
| DOM nodes | 726 |
| rAF FPS (3 s idle sample) | **60.6** |
| Long tasks (buffered observer) | 0 (max 0 ms) |
| Search filter round-trip | 38 ms |

**Honest gaps:** headless vsync is capped at **60 Hz** — **120 FPS is NOT verifiable in this
environment** (carried forward as an explicit non-verification). Single lab run, one viewport,
no network throttling; numbers are indicative only.

## Verdict

**BATCH-04 acceptance demonstrated: 24/24 probe checks PASS** — full XSS battery with placement
assertions (the §14 coverage gap is closed), axe pass clean at serious/critical on all three
pages, perf probe sampled. `npm run build` + `pnpm test` green (see run log). Probe tooling was
ephemeral under `/tmp` and deleted after the run.
