# Project Progress Log: Persian Editor & Token Counter

## Day 1 — Project Skeleton & Live Deployment (Completed)

### Completed Tasks

- Created Next.js project with TypeScript, Tailwind CSS, ESLint, App Router, and `src/` directory.
- Enabled static export (`output: "export"` and `images: { unoptimized: true }`) in `next.config.ts`.
- Removed default Google Fonts (`Geist`) from `src/app/layout.tsx` and configured Persian RTL layout (`lang="fa" dir="rtl"`).
- Created `SPEC.md` defining project goals, MVP scope, architectural decisions, out-of-scope items, and success criteria.
- Connected repository to GitHub (`main` branch) and pushed initial commit.
- Added `wrangler.jsonc` with `assets.directory: "./out"` and deployed static assets to Cloudflare Workers.

### Key Decisions & Concepts

- **Layer-based Architecture:** Separating pure logic (`src/lib/`) from UI (`src/components/` and `src/app/`) makes unit testing with Vitest simple and fast.
- **No External Google Fonts Dependency:** Ensures `npm run build` works reliably offline or behind restricted networks.
- **Cloudflare Workers (Static Assets) over OpenNext:** Explicitly configured `wrangler.jsonc` to serve `./out` directly, keeping the app 100% client-side with no server or database.
- **Client-side Security:** Focused on avoiding `dangerouslySetInnerHTML` (XSS), keeping Regex simple (ReDoS), and verifying dependencies.

---

## Day 2 — Vitest Setup & Core Persian Normalizer (Completed)

### Completed Tasks

- Resolved `@types/node` peer dependency conflict (`v20` vs `v24`) and installed `vitest` alongside `@types/node@24` to match local Node `v24.19.0`.
- Added `test` and `test:run` scripts to `package.json`.
- Implemented pure normalization modules under `src/lib/normalizer/`:
  - `characters.ts`: Arabic `ي`/`ك` to Persian `ی`/`ک`.
  - `digits.ts`: Unified English, Arabic, and Persian digits (`fa` default, optional `en`).
  - `spacing.ts`: Whitespace cleanup, paragraph preservation, and Persian punctuation spacing (preserving decimals, times, and URLs).
  - `index.ts`: Unified `normalizePersianText` pipeline with toggleable `NormalizeOptions`.
- Added 15 passing unit and integration tests across 4 `.test.ts` files and verified `npm run build`.

### Key Decisions & Concepts

- **Clean dependency resolution over `--force`:** Checked local Node version first and aligned `@types/node` instead of bypassing npm warnings.
- **Unicode escapes & single-pass Regex:** Used explicit Unicode ranges (`\u064A`, `\u0660-\u0669`, etc.) and linear Regex patterns to prevent visual ambiguity and ReDoS.
- **`.ts` vs `.tsx` boundary:** Kept `src/lib/` strictly `.ts` (pure logic, fast millisecond tests) separated from React UI (`.tsx`).
- **Pipeline & Barrel pattern:** Exposed a single entry point via `index.ts` so the upcoming UI only interacts with one configurable function.

---

## Day 3 — ZWNJ Normalization & Persian Tokenizer Engine (Completed)

### Completed Tasks

- Completed `src/lib/normalizer/` by adding ZWNJ (نیم‌فاصله) support:
  - `zwnj.ts`: Cleanup of duplicate/stray `\u200C`, automatic ZWNJ for `می`/`نمی`, `ها` (and derivatives), and `تر`/`ترین` using Unicode-aware boundaries and lookaheads.
  - Updated `index.ts` pipeline order (`characters` → `digits` → `zwnj` → `spacing`) with toggleable `zwnj` option and regression tests.
- Implemented the client-side analysis and token estimation engine under `src/lib/tokenizer/`:
  - `stats.ts`: Accurate Persian-aware metrics (`characters`, `charactersNoSpaces`, `words` preserving ZWNJ words, `lines`, `paragraphs`, `zwnjCount`).
  - `estimate.ts`: Zero-dependency `O(n)` Persian-aware token estimator (`estimatedTokens`, `persianChars`, `latinChars`, `otherChars`) using Unicode-safe iteration (`for...of`).
  - `index.ts`: Unified `analyzeText` barrel entry combining `TextStats` and `TokenEstimate`.
- Reached 33 passing tests across 8 `.test.ts` files and verified clean static production build (`npm run build`).

### Key Decisions & Concepts

- **Pipeline ordering & regression guard:** Running `zwnj` after `characters` ensures Arabic `مي` is normalized before ZWNJ rules run, and running it before `spacing` cleans up leftover spaces from removed stray ZWNJs.
- **Unicode word boundaries & `for...of`:** Avoided ASCII-only `\b` for Persian text and used `for...of` + `codePointAt` so multi-byte emojis are never split mid-character.
- **Clean two-function boundary:** The entire `src/lib/` layer exposes `normalizePersianText` and `analyzeText` for the UI.

---

## Day 4 — RTL Graphite UI, Component Architecture & Live Integration (Completed)

### Completed Tasks

- Implemented the light/dark Graphite design system in `src/app/globals.css` with CSS custom properties, `Vazirmatn` Persian typography (`letter-spacing: 0`), CSS logical properties (`ps-*`, `border-s`), `tabular-nums` for aligned Persian digits, and `lucide-react` icons.
- Split the interactive workspace into modular client components under `src/components/`:
  - `TopBar.tsx`: Application header and light/dark theme toggle.
  - `EditorPanel.tsx`: RTL textarea, toolbar actions (normalize with `Ctrl+Enter`, undo, sample text, copy with feedback, clear), and bottom status bar with change deltas and ZWNJ counter.
  - `AnalysisSidebar.tsx`: Live text metrics, token estimation card, and interactive normalization rule toggles.
- Wired `normalizePersianText` and `analyzeText` into `src/app/page.tsx` using memoized analysis (`useMemo`) and managed editor state.
- Recovered `@tailwindcss/turbopack` configuration in `next.config.ts` from Git history, verified `npm run lint`, all 33 Vitest tests, and static production build (`npm run build`), then updated the live Cloudflare deployment.

### Key Decisions & Concepts

- **Strict UI/Logic separation:** Components remain thin presentation layers receiving props and callbacks from `page.tsx`, keeping `src/lib/` completely React-free.
- **RTL-first styling standards:** Used logical CSS properties, `<bdi dir="ltr">` for mixed Latin/numeric deltas, and mirrored directional icons (`Undo2`) so the layout feels native in Persian.

---

## Day 5 — Persistence, Diff Engine, Multi-Model Comparison & Portfolio Polish (Completed)

### Completed Tasks

- **Hydration-Safe Client Storage (`src/lib/storage.ts` & `storage.test.ts`):**
  - Implemented versioned `localStorage` store (`persian-editor-tokenizer:v1`) persisting `theme`, `text`, and `options` using React 19 `useSyncExternalStore` with cross-tab `storage` event synchronization and a 100k-char storage guard.
  - Added defensive `parsePersistedState` with runtime Type Guards falling back field-by-field on malformed or outdated JSON.
- **Word-Level Persian Diff View (`src/lib/diff.ts`, `diff.test.ts`, `EditorPanel.tsx`, `globals.css`):**
  - Built a prefix/suffix-trimmed LCS diff engine (`computeTextDiff`) tokenizing words, punctuation, and whitespace with a `MAX_LCS_CELLS` (`250_000`) performance guard.
  - Added inline diff rendering inside `EditorPanel` using semantic `<del>` and `<ins>` elements.
- **Multi-Model Token Comparison (`src/lib/tokenizer/models.ts`, `models.test.ts`, `ModelComparisonCard.tsx`):**
  - Added offline token and context-window usage profiles and relative comparison bars.
- **Portfolio Readiness & v1.0 Release:**
  - Replaced default `favicon.ico` with a custom graphite SVG icon (`src/app/icon.svg`) and added Persian SEO, Open Graph (`locale: "fa_IR"`), and Twitter metadata in `src/app/layout.tsx`.
  - Authored bilingual documentation (`README.md` and `README.fa.md`), added an `MIT` `LICENSE`, and deployed v1.0 to Cloudflare Workers.

---

## Day 6 — v1.1 Architectural Hardening, Exact BPE Tokenization & Benchmark (Completed)

### Completed Tasks

- **Phase 1 — Normalizer Hardening & Undo State Fix:**
  - Implemented a ReDoS-safe **Mask & Restore** pipeline in `src/lib/normalizer/index.ts` using Unicode Private Use placeholders to protect URLs and email addresses from digit conversion and punctuation spacing.
  - Upgraded `src/lib/normalizer/zwnj.ts` with curated `Set` exception lists for Persian homographs (`می` as noun/wine and `تر` as adjective/wet + idioms like `تر و تازه`) while preserving comparative adjectives (`بزرگ‌تر و سریع‌ترین`).
  - Fixed Undo state handling so manual edits clear stale undo snapshots cleanly.
- **Phase 2 — Multi-Level Diff Engine (`src/lib/diff.ts`):**
  - Overhauled `computeTextDiff` into a three-tier hierarchical engine (**Line → Sentence → Word**) so long multi-hundred-word documents no longer collapse into full-text replacements when exceeding `MAX_LCS_CELLS`.
  - Added a ~400-word regression test in `src/lib/diff.test.ts`.
- **Phase 3 — Exact Offline BPE Tokenization (`gpt-tokenizer`):**
  - Replaced heuristic character-weight estimation with pure-JS `gpt-tokenizer` (`o200k_base` and `cl100k_base`), keeping full compatibility with Next.js static export (`output: "export"`) and zero WASM overhead.
  - Unified `src/lib/tokenizer/estimate.ts`, `src/lib/tokenizer/models.ts`, `AnalysisSidebar.tsx`, and `ModelComparisonCard.tsx` to display exact OpenAI BPE counts (`GPT-4o / o3` vs. `GPT-4 / 3.5`).
  - Updated tokenizer unit tests, reaching **56 passing tests across 12 test suites**.
- **Phase 4 — Token Benchmark & Documentation:**
  - Created `scripts/benchmark.ts` to measure the real-world impact of Persian normalization across 10 diverse samples: **-6.9% fewer tokens on `o200k_base`** (up to -23.3% on messy text) and **+2.9% on legacy `cl100k_base`** (with `o200k_base` ~55% more efficient overall on Persian).
  - Updated `README.md`, `README.fa.md`, and `PROGRESS.md` with full architectural notes and reproducible benchmark tables.

### Project Status

- **v1.1 Complete & Verified:** All 56 Vitest unit/integration tests pass, static build (`npm run build`) is clean, and bilingual documentation with reproducible benchmark data is ready for GitHub and Cloudflare deployment.