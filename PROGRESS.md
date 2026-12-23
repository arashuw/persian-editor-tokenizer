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
* Difference between `npm run dev` and `npm run build`, and generated directories (`.next/`, `out/`, `node\\\_modules/`).
* Transitive dependencies in `node\\\_modules/`.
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

\- \*\*Unicode escapes \& single-pass Regex:\*\* Used explicit Unicode ranges (`\\u064A`, `\\u0660-\\u0669`, etc.) and linear Regex patterns to prevent visual ambiguity and ReDoS.

\- \*\*`.ts` vs `.tsx` boundary:\*\* Kept `src/lib/` strictly `.ts` (pure logic, fast millisecond tests) separated from React UI (`.tsx`).

\- \*\*Pipeline \& Barrel pattern:\*\* Exposed a single entry point via `index.ts` so the upcoming UI only interacts with one configurable function.



\### Next Step (Day 3)

\- Implement Persian ZWNJ (نیم‌فاصله) rules or build the client-side tokenizer/counter module (`src/lib/tokenizer/`) and connect the engine to the first UI draft.

