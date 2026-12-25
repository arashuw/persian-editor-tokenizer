# Project Progress Log: Persian Editor \& Token Counter

## Day 1 — Project Skeleton \& Live Deployment (Completed)

### Tasks Completed

* Created Next.js project with TypeScript, Tailwind CSS, ESLint, App Router, and `src/` directory.
* Enabled static export (`output: "export"` and `images: { unoptimized: true }`) in `next.config.ts`.
* Removed default Google Fonts (`Geist`) from `src/app/layout.tsx` and configured Persian RTL layout (`lang="fa" dir="rtl"`).
* Created `SPEC.md` defining project goals, MVP scope, architectural decisions, out-of-scope items, and success criteria.
* Connected repository to GitHub (`main` branch) and pushed initial commit.
* Added `wrangler.jsonc` with `assets.directory: "./out"` and deployed static assets to Cloudflare Workers.

### Key Architectural Decisions

* **Layer-based Architecture:** Separating pure logic (`src/lib/`) from UI (`src/components/` and `src/app/`) makes unit testing with Vitest simple and fast.
* **No External Google Fonts Dependency:** Ensures `npm run build` works reliably offline or behind restricted networks.
* **Cloudflare Workers (Static Assets) over OpenNext:** Explicitly configured `wrangler.jsonc` to serve `./out` directly, keeping the app 100% client-side with no server or database.
* **Client-side Security:** Focused on avoiding `dangerouslySetInnerHTML` (XSS), keeping Regex simple (ReDoS), and verifying dependencies.

### Concepts Reviewed

* Difference between `warn` and `ERR!`, and the meaning of `peer dependency` in npm.
* Difference between `npm run dev` and `npm run build`, and generated directories (`.next/`, `out/`, `node\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_modules/`).
* Transitive dependencies in `node\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_modules/`.
* Meaning of `origin` in Git and using commits as safe restore points.
* Server-side adapters (OpenNext) vs. pure static asset hosting on Cloudflare.

### Next Steps (Day 2)

* Install and configure Vitest.
* Implement basic Persian normalization rules (Arabic `ي`/`ك` conversion, digit normalization, and punctuation spacing) with unit tests in `src/lib/normalizer/`.

\## Day 2 — Vitest Setup \& Core Persian Normalizer (Completed)



\### Completed Tasks

\- Resolved `@types/node` peer dependency conflict (`v20` vs `v24`) and installed `vitest` alongside `@types/node@24` to match local Node `v24.19.0`

\- Added `test` and `test:run` scripts to `package.json`

\- Implemented pure normalization modules under `src/lib/normalizer/`:

&#x20; - `characters.ts`: Arabic `ي`/`ك` to Persian `ی`/`ک`

&#x20; - `digits.ts`: Unified English, Arabic, and Persian digits (`fa` default, optional `en`)

&#x20; - `spacing.ts`: Whitespace cleanup, paragraph preservation, and Persian punctuation spacing (preserving decimals, times, and URLs)

&#x20; - `index.ts`: Unified `normalizePersianText` pipeline with toggleable `NormalizeOptions`

\- Added 15 passing unit and integration tests across 4 `.test.ts` files and verified `npm run build`



\### Key Decisions \& Concepts

\- \*\*Clean dependency resolution over `--force`:\*\* Checked local Node version first and aligned `@types/node` instead of bypassing npm warnings.

\- \*\*Unicode escapes \& single-pass Regex:\*\* Used explicit Unicode ranges (`\\\\\\\\\\\\\\\\u064A`, `\\\\\\\\\\\\\\\\u0660-\\\\\\\\\\\\\\\\u0669`, etc.) and linear Regex patterns to prevent visual ambiguity and ReDoS.

\- \*\*`.ts` vs `.tsx` boundary:\*\* Kept `src/lib/` strictly `.ts` (pure logic, fast millisecond tests) separated from React UI (`.tsx`).

\- \*\*Pipeline \& Barrel pattern:\*\* Exposed a single entry point via `index.ts` so the upcoming UI only interacts with one configurable function.



\### Next Step (Day 3)

\- Implement Persian ZWNJ (نیم‌فاصله) rules or build the client-side tokenizer/counter module (`src/lib/tokenizer/`) and connect the engine to the first UI draft.

\## Day 3 — ZWNJ Normalization \& Persian Tokenizer Engine (Completed)



\### Completed Tasks

\- Completed `src/lib/normalizer/` by adding ZWNJ (نیم‌فاصله) support:

&#x20; - `zwnj.ts`: Cleanup of duplicate/stray `\\\\\\\\u200C`, automatic ZWNJ for `می`/`نمی`, `ها` (and derivatives), and `تر`/`ترین` using Unicode-aware boundaries and lookaheads

&#x20; - Updated `index.ts` pipeline order (`characters` → `digits` → `zwnj` → `spacing`) with toggleable `zwnj` option and regression tests

\- Implemented the client-side analysis and token estimation engine under `src/lib/tokenizer/`:

&#x20; - `stats.ts`: Accurate Persian-aware metrics (`characters`, `charactersNoSpaces`, `words` preserving ZWNJ words, `lines`, `paragraphs`, `zwnjCount`)

&#x20; - `estimate.ts`: Zero-dependency $O(n)$ Persian-aware token estimator (`estimatedTokens`, `persianChars`, `latinChars`, `otherChars`) using Unicode-safe iteration (`for...of`)

&#x20; - `index.ts`: Unified `analyzeText` barrel entry combining `TextStats` and `TokenEstimate`

\- Reached 33 passing tests across 8 `.test.ts` files and verified clean static production build (`npm run build`)



\### Key Decisions \& Concepts

\- \*\*Pipeline ordering \& regression guard:\*\* Running `zwnj` after `characters` ensures Arabic `مي` is normalized before ZWNJ rules run, and running it before `spacing` cleans up leftover spaces from removed stray ZWNJs.

\- \*\*Unicode word boundaries \& `for...of`:\*\* Avoided ASCII-only `\\\\\\\\b` for Persian text and used `for...of` + `codePointAt` so multi-byte emojis are never split mid-character.

\- \*\*Zero-dependency heuristic tokenizer for MVP:\*\* Kept the static bundle fast (no multi-megabyte WASM dictionaries) while being far more accurate for Persian than naive `length / 4`.

\- \*\*Clean two-function boundary:\*\* The entire `src/lib/` layer now exposes just `normalizePersianText` and `analyzeText` for the upcoming UI.



\### Next Step (Day 4)

\- Build the interactive RTL Persian Editor \& Tokenizer UI (`src/components/` and `src/app/page.tsx`), wire up `normalizePersianText` and `analyzeText`, add live stats/token cards, rule toggles, and copy/clear actions, then deploy live to Cloudflare.

Day 4 — RTL Persian Editor UI, Design System \& Live Deployment (Completed)



Completed Tasks



Established the Unslop Graphite design system (light and dark themes) and strict RTL typography rules:



Installed lucide-react for a unified 16px (strokeWidth={1.5}) icon set.



Configured Vazirmatn via next/font/google (400, 500, 600) with lang="fa" dir="rtl" in src/app/layout.tsx.



Defined light/dark Graphite CSS design tokens, letter-spacing: 0, and line-height: 1.7 in src/app/globals.css.



Built modular UI components under src/components/:



TopBar.tsx: Quiet 56px header with product title, local-processing indicator, and light/dark theme toggle.



EditorPanel.tsx: RTL textarea, Ctrl/Cmd + Enter shortcut, Undo/Sample/Copy/Clear actions, live ZWNJ indicator, and signed normalization diff report.



AnalysisSidebar.tsx: Live token estimate card, horizontal character composition bar (Persian, Latin, Other), text statistics list, rule switches, and digit-style radio group.



Wired all components to normalizePersianText and analyzeText in src/app/page.tsx using useMemo for live analysis and useRef for safe clipboard timer cleanup.



Debugged and resolved styling loss in Next.js 16 (Turbopack) by restoring the @tailwindcss/turbopack rule in next.config.ts from Git history (git log -p), fixed src/components/ directory naming, and verified npm run lint, npm run test:run, and npm run build.



Committed Day 4 changes (feat(ui): build RTL Persian editor and token analysis workspace), pushed to GitHub, and verified live deployment on Cloudflare.



Key Decisions \& Concepts



Public portfolio over obfuscation: Kept the repository public and focused on clean architecture, modular components, and maintainable code.



Strict RTL engineering: Used CSS logical properties (border-s, ps-3, text-start), mirrored directional icons (scale-x-\[-1] on Undo2), isolated signed numbers with <bdi dir="ltr">, and enforced tabular-nums with Intl.NumberFormat("fa-IR").



State ownership \& clean boundaries: Kept src/app/page.tsx as the single state owner interacting with src/lib/ solely through normalizePersianText and analyzeText, while presentational components remain decoupled via typed props.



Git history as a debugging tool: Used git --no-pager log -p next.config.ts to identify the missing @tailwindcss/turbopack loader that caused Unknown at rule: @theme.



Next Step (Day 5)



Add client-side persistence (localStorage) for theme, editor text, and normalization options.



Optionally add a standout technical feature (before/after Diff View or multi-model token breakdown).



Polish the repository for portfolio presentation (README.md with architecture notes, live link, and screenshots, custom favicon, and Open Graph metadata).



\# Project Progress Log: Persian Editor \& Token Counter



\## Day 1 — Project Skeleton \& Live Deployment (Completed)



\### Completed Tasks



\- Created Next.js project with TypeScript, Tailwind CSS, ESLint, App Router, and `src/` directory.

\- Enabled static export (`output: "export"` and `images: { unoptimized: true }`) in `next.config.ts`.

\- Removed default Google Fonts (`Geist`) from `src/app/layout.tsx` and configured Persian RTL layout (`lang="fa" dir="rtl"`).

\- Created `SPEC.md` defining project goals, MVP scope, architectural decisions, out-of-scope items, and success criteria.

\- Connected repository to GitHub (`main` branch) and pushed initial commit.

\- Added `wrangler.jsonc` with `assets.directory: "./out"` and deployed static assets to Cloudflare Workers.



\### Key Decisions \& Concepts



\- \*\*Layer-based Architecture:\*\* Separating pure logic (`src/lib/`) from UI (`src/components/` and `src/app/`) makes unit testing with Vitest simple and fast.

\- \*\*No External Google Fonts Dependency:\*\* Ensures `npm run build` works reliably offline or behind restricted networks.

\- \*\*Cloudflare Workers (Static Assets) over OpenNext:\*\* Explicitly configured `wrangler.jsonc` to serve `./out` directly, keeping the app 100% client-side with no server or database.

\- \*\*Client-side Security:\*\* Focused on avoiding `dangerouslySetInnerHTML` (XSS), keeping Regex simple (ReDoS), and verifying dependencies.

\- \*\*Concepts Reviewed:\*\* `warn` vs `ERR!` and `peer dependency` in npm; `npm run dev` vs `npm run build` and generated folders (`.next/`, `out/`, `node\_modules/`); transitive dependencies; `origin` in Git; static asset hosting vs server adapters.



\### Next Steps (Day 2)



\- Install and configure Vitest.

\- Implement basic Persian normalization rules (Arabic `ي`/`ك` conversion, digit normalization, and punctuation spacing) with unit tests in `src/lib/normalizer/`.



\---



\## Day 2 — Vitest Setup \& Core Persian Normalizer (Completed)



\### Completed Tasks



\- Resolved `@types/node` peer dependency conflict (`v20` vs `v24`) and installed `vitest` alongside `@types/node@24` to match local Node `v24.19.0`.

\- Added `test` and `test:run` scripts to `package.json`.

\- Implemented pure normalization modules under `src/lib/normalizer/`:

&#x20; - `characters.ts`: Arabic `ي`/`ك` to Persian `ی`/`ک`.

&#x20; - `digits.ts`: Unified English, Arabic, and Persian digits (`fa` default, optional `en`).

&#x20; - `spacing.ts`: Whitespace cleanup, paragraph preservation, and Persian punctuation spacing (preserving decimals, times, and URLs).

&#x20; - `index.ts`: Unified `normalizePersianText` pipeline with toggleable `NormalizeOptions`.

\- Added 15 passing unit and integration tests across 4 `.test.ts` files and verified `npm run build`.



\### Key Decisions \& Concepts



\- \*\*Clean dependency resolution over `--force`:\*\* Checked local Node version first and aligned `@types/node` instead of bypassing npm warnings.

\- \*\*Unicode escapes \& single-pass Regex:\*\* Used explicit Unicode ranges (`\\u064A`, `\\u0660-\\u0669`, etc.) and linear Regex patterns to prevent visual ambiguity and ReDoS.

\- \*\*`.ts` vs `.tsx` boundary:\*\* Kept `src/lib/` strictly `.ts` (pure logic, fast millisecond tests) separated from React UI (`.tsx`).

\- \*\*Pipeline \& Barrel pattern:\*\* Exposed a single entry point via `index.ts` so the upcoming UI only interacts with one configurable function.



\### Next Steps (Day 3)



\- Implement Persian ZWNJ (نیم‌فاصله) rules and build the client-side tokenizer/counter module (`src/lib/tokenizer/`).



\---



\## Day 3 — ZWNJ Normalization \& Persian Tokenizer Engine (Completed)



\### Completed Tasks



\- Completed `src/lib/normalizer/` by adding ZWNJ (نیم‌فاصله) support:

&#x20; - `zwnj.ts`: Cleanup of duplicate/stray `\\u200C`, automatic ZWNJ for `می`/`نمی`, `ها` (and derivatives), and `تر`/`ترین` using Unicode-aware boundaries and lookaheads.

&#x20; - Updated `index.ts` pipeline order (`characters` → `digits` → `zwnj` → `spacing`) with toggleable `zwnj` option and regression tests.

\- Implemented the client-side analysis and token estimation engine under `src/lib/tokenizer/`:

&#x20; - `stats.ts`: Accurate Persian-aware metrics (`characters`, `charactersNoSpaces`, `words` preserving ZWNJ words, `lines`, `paragraphs`, `zwnjCount`).

&#x20; - `estimate.ts`: Zero-dependency `O(n)` Persian-aware token estimator (`estimatedTokens`, `persianChars`, `latinChars`, `otherChars`) using Unicode-safe iteration (`for...of`).

&#x20; - `index.ts`: Unified `analyzeText` barrel entry combining `TextStats` and `TokenEstimate`.

\- Reached 33 passing tests across 8 `.test.ts` files and verified clean static production build (`npm run build`).



\### Key Decisions \& Concepts



\- \*\*Pipeline ordering \& regression guard:\*\* Running `zwnj` after `characters` ensures Arabic `مي` is normalized before ZWNJ rules run, and running it before `spacing` cleans up leftover spaces from removed stray ZWNJs.

\- \*\*Unicode word boundaries \& `for...of`:\*\* Avoided ASCII-only `\\b` for Persian text and used `for...of` + `codePointAt` so multi-byte emojis are never split mid-character.

\- \*\*Zero-dependency heuristic tokenizer for MVP:\*\* Kept the static bundle fast (no multi-megabyte WASM dictionaries) while being far more accurate for Persian than naive `length / 4`.

\- \*\*Clean two-function boundary:\*\* The entire `src/lib/` layer now exposes `normalizePersianText` and `analyzeText` for the UI.



\### Next Steps (Day 4)



\- Build the interactive RTL Persian Editor \& Tokenizer UI (`src/components/` and `src/app/page.tsx`), wire up `normalizePersianText` and `analyzeText`, add live stats/token cards, rule toggles, and copy/clear actions, then deploy live to Cloudflare.



\---



\## Day 4 — RTL Graphite UI, Component Architecture \& Live Integration (Completed)



\### Completed Tasks



\- Implemented the light/dark Graphite design system in `src/app/globals.css` with CSS custom properties, `Vazirmatn` Persian typography (`letter-spacing: 0`), CSS logical properties (`ps-\*`, `border-s`), `tabular-nums` for aligned Persian digits, and `lucide-react` icons.

\- Split the interactive workspace into modular client components under `src/components/`:

&#x20; - `TopBar.tsx`: Application header and light/dark theme toggle.

&#x20; - `EditorPanel.tsx`: RTL textarea, toolbar actions (normalize with `Ctrl+Enter`, undo, sample text, copy with feedback, clear), and bottom status bar with change deltas and ZWNJ counter.

&#x20; - `AnalysisSidebar.tsx`: Live text metrics, token estimation card, and interactive normalization rule toggles.

\- Wired `normalizePersianText` and `analyzeText` into `src/app/page.tsx` using memoized analysis (`useMemo`) and managed editor state.

\- Recovered `@tailwindcss/turbopack` configuration in `next.config.ts` from Git history, verified `npm run lint`, all 33 Vitest tests, and static production build (`npm run build`), then updated the live Cloudflare deployment.



\### Key Decisions \& Concepts



\- \*\*Strict UI/Logic separation:\*\* Components remain thin presentation layers receiving props and callbacks from `page.tsx`, keeping `src/lib/` completely React-free.

\- \*\*RTL-first styling standards:\*\* Used logical CSS properties, `<bdi dir="ltr">` for mixed Latin/numeric deltas, and mirrored directional icons (`Undo2`) so the layout feels native in Persian.

\- \*\*Git as a safety net:\*\* Restored broken build configuration cleanly from commit history instead of patching symptoms blindly.



\### Next Steps (Day 5)



\- Add hydration-safe `localStorage` persistence.

\- Build a Persian word-level Diff View and multi-model token comparison card.

\- Finalize portfolio assets (SVG favicon, SEO/Open Graph metadata, `README.md`, and license) and deploy v1.



\---



\## Day 5 — Persistence, Diff Engine, Multi-Model Comparison \& Portfolio Polish (Completed)



\### Completed Tasks



\- \*\*Hydration-Safe Client Storage (`src/lib/storage.ts` \& `storage.test.ts`):\*\*

&#x20; - Implemented versioned `localStorage` store (`persian-editor-tokenizer:v1`) persisting `theme`, `text`, and `options` using React 19 `useSyncExternalStore` with cross-tab `storage` event synchronization.

&#x20; - Added defensive `parsePersistedState` with runtime Type Guards falling back field-by-field on malformed or outdated JSON (5 unit tests).

\- \*\*Word-Level Persian Diff View (`src/lib/diff.ts`, `diff.test.ts`, `EditorPanel.tsx`, `globals.css`):\*\*

&#x20; - Built a prefix/suffix-trimmed LCS diff engine (`computeTextDiff`) tokenizing words, punctuation, and whitespace with a `MAX\_LCS\_CELLS` (`250\_000`) performance guard (4 unit tests).

&#x20; - Added inline diff rendering inside `EditorPanel` using semantic `<del>` and `<ins>` elements with dedicated light/dark diff color tokens.

\- \*\*Multi-Model Token Comparison (`src/lib/tokenizer/models.ts`, `models.test.ts`, `ModelComparisonCard.tsx`):\*\*

&#x20; - Added offline token and context-window usage profiles for \*\*Gemini\*\* (`1M`), \*\*GPT-4o\*\* (`128K`), and \*\*Claude\*\* (`200K`) exported cleanly via `src/lib/tokenizer/index.ts` (4 unit tests).

&#x20; - Built `ModelComparisonCard` with relative comparison bars and Persian-formatted context usage percentages, wired into `src/app/page.tsx`.

\- \*\*Portfolio Readiness \& Final Release:\*\*

&#x20; - Replaced default `favicon.ico` with a custom graphite SVG icon (`src/app/icon.svg`) and added Persian SEO, Open Graph (`locale: "fa\_IR"`), and Twitter metadata in `src/app/layout.tsx`.

&#x20; - Resolved an accidental overwrite of `src/app/layout.tsx` via `git checkout -- src/app/layout.tsx`.

&#x20; - Authored bilingual documentation (`README.md` and `README.fa.md`) with live Cloudflare demo link and added an `MIT` `LICENSE` file.

\- Reached \*\*46 passing tests across 11 `.test.ts` files\*\*, verified clean `npm run lint` and static `npm run build`, pushed to GitHub, and updated the live Cloudflare Workers deployment.



\### Key Decisions \& Concepts



\- \*\*`useSyncExternalStore` over `useEffect` for `localStorage`:\*\* Eliminates Next.js static-export hydration mismatches, avoids `react-hooks/set-state-in-effect` lint violations, and provides native multi-tab sync.

\- \*\*Word-level diffing for Persian script:\*\* Splitting on words/punctuation/whitespace rather than characters guarantees connected Persian glyphs are never broken across `<ins>`/`<del>` tags.

\- \*\*Bounded algorithm complexity:\*\* Trimming common prefixes/suffixes in `O(n)` and capping the `Int32Array` DP table ensures large text pastes never freeze the browser.

\- \*\*Narrow interfaces (`Pick<TokenEstimate, ...>`) \& backward compatibility:\*\* Exporting `estimateTokensByModel` alongside `analyzeText` added multi-model support with zero breaking changes to existing tests.



\### Project Status



\- \*\*v1.0 Complete \& Deployed:\*\* All core features, 46 automated tests, bilingual documentation, MIT license, and static Cloudflare deployment are finalized and ready for portfolio presentation.

