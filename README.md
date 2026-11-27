# Recipe Book Maker

A client-side digital cookbook and recipe management web application built with Vue 3 and Tailwind CSS. Features a Pinterest-style staggered masonry feed, client-side image storage using IndexedDB, dynamic recipe scaling, and dual theme support.

Live Demo: [https://recipe-book-maker.vercel.app/](https://recipe-book-maker.vercel.app/)

---

## Features

- **Pinterest-Style Masonry Feed:** Responsive multi-column layout with staggered cards adapting to varied image aspect ratios.
- **Client-Side Image Storage:** Drag-and-drop cover photo uploader storing raw image blobs directly in IndexedDB without backend dependencies or storage quota limitations.
- **Dynamic Recipe Form:** Real-time form builder with customizable cook times, servings, category pickers, difficulty selectors, dynamic tag input, and reorderable ingredient and direction rows.
- **Interactive Recipe Lightbox:** Detailed modal view featuring an interactive ingredient checklist (checkable shopping/cooking mode) and dynamic serving multiplier (1x, 2x, 3x, 4x) with auto-calculated quantities.
- **Instant Search & Multi-Tag Filtering:** Client-side tokenized search across titles, descriptions, and ingredients, combined with category pills and expandable tag filters.
- **Dual Theme Support:** Light and dark theme palettes with automatic system preference detection and local storage persistence.
- **Data Portability:** JSON backup export and import functionality to transfer recipe books across devices.
- **Print-to-PDF Friendly:** Dedicated print stylesheet (`@media print`) for individual recipes and whole-book catalog printing.

---

## Design System — the "Larder" palette

The interface is painted from one deliberate palette defined once in `src/style.css` inside Tailwind's
CSS-first `@theme` block. No stock Tailwind colour (`stone`, `zinc`, `amber`, `emerald`, `rose`,
`white`, …) is used anywhere in `src/` — `grep -rEoh '\\b(bg|text|border|ring|divide|fill|stroke|outline|from|via|to)-(stone|zinc|amber|emerald|rose|slate|gray|neutral|red)-' src | wc -l` returns `0`.
Nothing here is a borrowed brand colour: it is "a cook's kitchen at golden hour" — parchment paper,
cocoa ink, paprika, herb green and chili.

### Light theme tokens

| Token | Hex | Role | Measured contrast |
|---|---|---|---|
| `surface` | `#fffdf9` | Page background (warm parchment) | ink 16.78 · ink-muted 7.52 · ink-subtle 6.05 |
| `surface-alt` | `#f7f0e3` | Card / hover fills | ink 15.04 · ink-muted 6.74 · ink-subtle 5.43 |
| `surface-sunken` | `#efe6d5` | Wells, inset rows | ink 13.76 · ink-muted 6.17 · ink-subtle 4.96 |
| `line` | `#e3d8c5` | Hairlines (decorative) | 1.39 on surface — never carries meaning alone |
| `line-strong` | `#8a7b6b` | Input borders, dividers | 4.03 / 3.61 / 3.31 |
| `ink` | `#211b14` | Primary text | 16.78 on surface |
| `ink-muted` | `#5c5245` | Secondary text | 7.52 / 6.74 / 6.17 |
| `ink-subtle` | `#6b6050` | Tertiary text, placeholders | 6.05 / 5.43 / 4.96 |
| `accent` | `#9d3318` | Paprika — primary action, links | 7.08 / 6.34 / 5.80 · white on accent 7.19 |
| `accent-strong` | `#7f2a12` | Pressed / hovered primary | 9.22 · white on it 9.37 |
| `accent-deep` | `#4a1a0d` | Text on soft accent fills | 11.21 on `accent-soft` |
| `accent-soft` | `#f6ddd2` | Selected chips, tinted blocks | accent 5.54 |
| `herb` | `#2c6644` | Success, dietary marks | 6.69 |
| `danger` | `#a11d33` | Destructive action, errors | 7.55 / 6.76 / 6.19 · white on danger 7.67 |

### Dark theme tokens

| Token | Hex | Role | Measured contrast |
|---|---|---|---|
| `night` | `#15110d` | Page background | night-ink 16.57 · night-muted 10.81 |
| `night-alt` | `#1e1913` | Card fills | night-ink 15.39 · night-muted 10.04 |
| `night-card` | `#2a231c` | Raised surfaces, inputs | night-ink 13.67 · night-muted 8.92 |
| `night-line` | `#3a322a` | Hairlines (decorative) | 1.49 — decoration only |
| `night-line-strong` | `#807665` | Borders that must be perceivable | 4.20 / 3.90 / 3.46 |
| `night-ink` | `#f6f0e6` | Primary text | 16.57 on night |
| `night-muted` | `#cec3b4` | Secondary text | 10.81 / 10.04 / 8.92 |
| `night-subtle` | `#a29689` | Tertiary text | 6.49 / 6.03 / 5.36 |
| `accent-night` | `#f2a15f` | Paprika lifted for dark ground | 8.98 on night · night ink on it 8.98 (10.80 for `accent-night-strong`) |
| `herb-night` | `#6fcf9b` | Herb lifted for dark ground | 9.91 |
| `danger-night` | `#ef8b95` | Chili lifted for dark ground | 7.87 |

### Rules the palette follows

- **Text never drops below 4.5:1** (3:1 for ≥24px display type); **every interactive boundary is ≥3:1**
  against the surface it sits on. Decorative hairlines (`line`, `night-line`) are the only
  sub-3:1 pairings and are never the sole signal for state.
- **One accent, one meaning.** Paprika means "primary/selected", herb means "good", chili means
  "destructive". A colour never appears without the matching word or icon.
- **Soft fills carry dark ink, not the accent hue.** `accent-soft` pairs with `accent-deep`
  (11.21:1) rather than `accent`, and the dark-mode equivalent pairs `accent-night-soft` with
  `accent-night-soft-ink`.
- **Elevation is warm, not neutral grey.** Shadows are tinted with the ink and accent hues
  (`--shadow-card`, `--shadow-glow`, `--shadow-glow-herb`) so cards sit on the parchment instead of
  floating on top of it.
- **The theme is persisted** under `localStorage['rbm-theme']`; `index.html` applies it before first
  paint (no flash) and mirrors the two backgrounds into `theme-color` for mobile browser chrome.

---

## Tech Stack

- **Framework:** Vue 3 (Composition API, `<script setup>`, TypeScript)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** Pinia
- **Local Database:** IndexedDB via `idb-keyval`
- **Utilities:** `@vueuse/core`
- **Icons:** `lucide-vue-next`

---

## Getting Started

### Prerequisites

- Node.js >= 24.0.0
- pnpm >= 10.0.0

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/mmy-lana/recipe-book-maker.git
   cd recipe-book-maker
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the local development server:
   ```bash
   pnpm dev
   ```

4. Build for production:
   ```bash
   pnpm build
   ```

5. Preview the production build:
   ```bash
   pnpm preview
   ```

6. Run lint and tests:
   ```bash
   pnpm lint
   pnpm test
   ```

---

## Storage & Architecture Notes

- **Offline-First:** All recipe metadata and user-uploaded images persist inside the browser via IndexedDB (`rbm:recipes` and `rbm:image:<id>`).
- **Memory Fallback:** If IndexedDB is disabled or blocked by the browser, the application falls back gracefully to `localStorage` and memory storage.
- **Preloaded Seed:** On initial launch, a curated demo dataset with typographic SVG covers is seeded automatically.

---

## Verification

Last full pass: 2026-11-28.

| Gate | Command | Result |
|---|---|---|
| Types & build | `pnpm build` (`vue-tsc -b && vite build`) | exit 0, ~250 ms, entry 145.87 kB / 54.45 kB gzip |
| Lint | `pnpm lint` | exit 0, zero findings |
| Unit tests | `pnpm test` | 20/20 fraction-parser tests green |
| Dependencies | `pnpm audit` | **0 known vulnerabilities** |
| Accessibility | axe-core 4.14 across 14 state cells: feed, lightbox open, export menu, delete confirm, empty search, filtered feed, `/create`, `/edit/:id` — light + dark × 390 / 1440 | 0 violations, 0 console errors, 0 sub-24px effective targets |
| Workflows | Playwright battery | create → reload → edit → delete, servings scaling, search, category + favourites filters, export, import (incl. duplicate + malformed file) all verified |

Notes on behaviour worth knowing:

- **The editor survives a reload.** `/edit/:id` waits for the IndexedDB hydration pass before deciding
  a recipe is missing, so a refresh keeps the form instead of bouncing to the feed.
- **Import is a merge, staged behind a confirmation.** The dialog states how many recipes are new and
  how many will update in place; re-importing the same file updates rather than duplicating.
- **Saving an invalid recipe is never silent.** Missing title, ingredients or steps produce visible
  messages wired through `aria-invalid` / `aria-describedby`.

## Dependency Audit

The latest dependency-audit state (capture-only, with reachability notes for each advisory) is recorded in [`docs/dependency-audit.md`](docs/dependency-audit.md).

## License

This project is open-source and available under the [MIT License](LICENSE).
