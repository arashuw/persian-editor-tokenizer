🌐 **Language:** English | [فارسی](./README.fa.md)

# Persian Editor & Token Counter

A client-side, RTL-first Persian text normalization workspace, multi-level diff viewer, and exact OpenAI BPE token counter built with Next.js, TypeScript, and Tailwind CSS. Designed for fast static delivery with zero backend dependencies—all text processing, tokenization, and file reading happen locally in the browser.

**Live Demo:** [persian-editor-tokenizer.arashafshar71382.workers.dev](https://persian-editor-tokenizer.arashafshar71382.workers.dev/)
![Persian Editor & Token Counter Preview 1](./docs/preview1.png)
![Persian Editor & Token Counter Preview 2](./docs/preview2.png)

---

## Key Features

- **Configurable Persian Normalization Pipeline (with Mask & Restore)**
  - Protects URLs (`http(s)://` and `www.`), email addresses, and common file names (such as `report2.pdf`) via a ReDoS-safe **Mask & Restore** pass using Unicode Private Use markers before normalization, preventing digit conversion or punctuation spacing from altering them.
  - Converts Arabic `ي` / `ك` to standard Persian `ی` / `ک`.
  - Unifies Persian, Arabic, and English digits (`fa`, `en`, or unchanged).
  - Applies Unicode-aware ZWNJ (نیم‌فاصله) rules for prefixes (`می` / `نمی`) and suffixes (`ها`, `تر` / `ترین`) with dedicated exception lists for homographs (e.g., *جام می ناب*, *لباس تر*, *تر و تازه*) while still applying ZWNJ to comparative forms such as *سرد تر و خشک تر* (`سرد‌تر و خشک‌تر`) and cleaning stray or duplicate ZWNJs.
  - Normalizes whitespace and punctuation spacing without breaking decimal numbers or timestamps.
- **Multi-Level Persian Diff View (Line → Sentence → Word)**
  - Highlights exact before/after changes using semantic `<del>` and `<ins>` elements.
  - Uses a three-tier hierarchical diff engine (Line → Sentence → Word, including sentence-pair alignment on long single-line paragraphs) so multi-hundred-word texts never collapse into full-text replacements while preserving connected Persian letterforms.
- **Local Text File Import (TXT / MD)**
  - Upload or **Drag & Drop** UTF-8 `.txt` and `.md` files (up to **3 MB**).
  - Automatic BOM stripping, line-ending normalization (`\r\n` → `\n`), and clear validation for unsupported formats, empty files, and size limits.
- **Exact Offline BPE Token Counting & Model Comparison**
  - Powered by pure-JS `gpt-tokenizer` (zero WASM overhead, fully compatible with Next.js static export).
  - Side-by-side exact token counts and context-window usage across OpenAI's official **`o200k_base`** (`GPT-4o / o3`) and **`cl100k_base`** (`GPT-4 Turbo`) encodings.
- **Hydration-Safe Persistence & RTL Workspace**
  - Persists theme, editor text, and normalization preferences in `localStorage` via React 19 `useSyncExternalStore` with field-by-field validation and cross-tab sync.
  - Built-in **100,000-character storage guard**: oversized texts remain fully editable and analyzable in memory without slowing down the UI or throwing `QuotaExceededError`.
  - Light/dark graphite design system, `Vazirmatn` typography, `tabular-nums`, safe one-click undo (automatically cleared on manual edits), quick copy, and `Ctrl+Enter` shortcut.

---

## Normalization Impact Benchmark

To measure the impact of Persian text normalization on LLM token consumption, 10 synthetic test samples across diverse categories (tech news, docs with links/files, social posts, academic text, formal emails, literary text with exceptions, etc.) were benchmarked against OpenAI's official `o200k_base` and `cl100k_base` encodings:

| # | Category | `o200k_base` (Before → After) | `o200k` Delta | `cl100k_base` (Before → After) | `cl100k` Delta |
|---:|---|---:|---:|---:|---:|
| 1 | Tech News | 43 → 33 | -10 (-23.3%) | 90 → 95 | +5 (+5.6%) |
| 2 | Technical Docs + Links | 35 → 33 | -2 (-5.7%) | 56 → 57 | +1 (+1.8%) |
| 3 | Social Media Post | 42 → 41 | -1 (-2.4%) | 85 → 89 | +4 (+4.7%) |
| 4 | Academic / Scientific | 36 → 33 | -3 (-8.3%) | 81 → 84 | +3 (+3.7%) |
| 5 | Formal Email | 35 → 33 | -2 (-5.7%) | 81 → 83 | +2 (+2.5%) |
| 6 | Product Review | 35 → 32 | -3 (-8.6%) | 78 → 77 | -1 (-1.3%) |
| 7 | Programming Article | 30 → 29 | -1 (-3.3%) | 60 → 63 | +3 (+5.0%) |
| 8 | Literary (with Exceptions) | 33 → 31 | -2 (-6.1%) | 59 → 56 | -3 (-5.1%) |
| 9 | Support Message | 35 → 34 | -1 (-2.9%) | 72 → 79 | +7 (+9.7%) |
| 10 | AI Prompt | 37 → 37 | 0 (0.0%) | 70 → 70 | 0 (0.0%) |
| **Total** | **10 Synthetic Samples** | **361 → 336** | **-25 (-6.9%)** | **732 → 753** | **+21 (+2.9%)** |

### Key Findings
- **6.9% fewer tokens on `o200k_base`:** Standardizing Arabic characters (`ي`/`ك`) and spacing reduces token consumption by **6.9% across all 10 synthetic samples** (and up to **23.3%** on sample #1).
- **Outlier sensitivity:** Sample #1 (heaviest in Arabic characters) accounts for 10 of the 25 saved tokens; excluding it, the average reduction across the remaining samples is **~4.7%**.
- **Tokenizer generation trade-off:** On `cl100k_base`, Persian vocabulary coverage is narrower, so inserting ZWNJ (`\u200C`) and Persian digits slightly increases token count (**+2.9%**). Overall, `o200k_base` is **~55% more token-efficient** than `cl100k_base` on normalized Persian text (336 vs. 753 tokens).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, `output: "export"`) & React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4 (`@tailwindcss/turbopack`) & `lucide-react`
- **Tokenization:** `gpt-tokenizer` (`o200k_base`, `cl100k_base`)
- **Testing:** Vitest 5 (unit & integration suites)
- **Hosting:** Cloudflare Workers (Static Assets)

---

## Architecture

Pure business logic lives strictly in `src/lib/` (`.ts` modules with zero React dependencies), cleanly separated from UI components in `src/components/` and orchestration in `src/app/`:

```text
src/
├── app/
│   ├── globals.css             # Light/dark design tokens & RTL typography defaults
│   ├── icon.svg                # Custom SVG favicon
│   ├── layout.tsx              # RTL root layout, Vazirmatn font, SEO & Open Graph metadata
│   └── page.tsx                # Client workspace wiring engines, storage, and UI panels
├── components/
│   ├── TopBar.tsx              # Brand header & theme switcher
│   ├── EditorPanel.tsx         # Textarea, toolbar, drag-and-drop, status deltas & Diff View
│   ├── AnalysisSidebar.tsx     # Live stats, exact o200k token counter, and rule controls
│   └── ModelComparisonCard.tsx # Exact OpenAI BPE comparison (o200k_base vs. cl100k_base)
└── lib/
    ├── normalizer/             # Mask/Restore + characters → digits → zwnj → spacing (+ tests)
    ├── tokenizer/              # Persian-aware stats & exact gpt-tokenizer wrappers (+ tests)
    ├── diff.ts                 # Multi-level Line → Sentence → Word LCS diff engine (+ tests)
    ├── fileImport.ts           # TXT/MD validation & reader with 3 MB limit (+ tests)
    └── storage.ts              # Versioned localStorage store with 100k-char guard (+ tests)
scripts/
└── benchmark.ts                # Reproducible 10-sample token benchmark script
```

---

## Engineering Highlights

- **Exact Pure-JS Tokenization in Static Export:** Uses `gpt-tokenizer` directly in the client bundle without WASM or backend API calls, keeping static deployment fast while delivering exact OpenAI BPE counts.
- **Mask & Restore + Exception-Aware ZWNJ:** Isolates URLs, `www.` domains, emails, and file names with Unicode Private Use placeholders before running normalization rules, and uses curated `Set` exception lists to handle homographs without blocking comparative adjectives.
- **Hierarchical Multi-Level Diff:** Eliminates unchanged lines and sentences and aligns sentence pairs on long changed hunks before running `Int32Array` word-level LCS, keeping memory bounded (`MAX_LCS_CELLS = 250,000`) without collapsing long documents into full replacements.
- **Defensive Client Storage:** Treats `localStorage` payloads as untrusted `unknown` data, falling back field-by-field on malformed or outdated values without hydration mismatches, and prevents redundant writes via a 100k-char guard.

---

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit & integration test suite
npm run test:run

# Run linter
npm run lint

# Build static production bundle (./out)
npm run build

# Reproduce the 10-sample token benchmark
npx tsx scripts/benchmark.ts
```

---

## License

MIT