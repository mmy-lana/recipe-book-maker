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
   git clone https://github.com/your-username/recipe-book-maker.git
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

---

## Storage & Architecture Notes

- **Offline-First:** All recipe metadata and user-uploaded images persist inside the browser via IndexedDB (`rbm:recipes` and `rbm:image:<id>`).
- **Memory Fallback:** If IndexedDB is disabled or blocked by the browser, the application falls back gracefully to `localStorage` and memory storage.
- **Preloaded Seed:** On initial launch, a curated demo dataset with typographic SVG covers is seeded automatically.

---

## License

This project is open-source and available under the [MIT License](LICENSE).
