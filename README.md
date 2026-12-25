🌐 **Language:** English | [فارسی](./README.fa.md)

# Persian Editor & Token Counter

A client-side, RTL-first Persian text normalization workspace and LLM token estimator built with Next.js, TypeScript, and Tailwind CSS. Designed for fast static delivery with zero backend dependencies—all text processing and file reading happen locally in the browser.

**Live Demo:** [persian-editor-tokenizer.arashafshar71382.workers.dev](https://persian-editor-tokenizer.arashafshar71382.workers.dev/)
![Persian Editor & Token Counter Preview 1](./docs/preview1.png)
![Persian Editor & Token Counter Preview 2](./docs/preview2.png)

---

## Key Features

- **Configurable Persian Normalization Pipeline**
  - Converts Arabic `ي` / `ك` to standard Persian `ی` / `ک`.
  - Unifies Persian, Arabic, and English digits (`fa`, `en`, or unchanged).
  - Applies Unicode-aware ZWNJ (نیم‌فاصله) rules for prefixes (`می` / `نمی`) and suffixes (`ها`, `تر` / `ترین`) while cleaning stray or duplicate ZWNJs.
  - Normalizes whitespace and punctuation spacing without breaking URLs, decimal numbers, or timestamps.
- **Word-Level Persian Diff View**
  - Highlights exact before/after changes using semantic `<del>` and `<ins>` elements.
  - Tokenizes by words, punctuation, and whitespace before running LCS so connected Persian letters are never split mid-word.
- **Local Text File Import (TXT / MD)**
  - Upload or **Drag & Drop** UTF-8 `.txt` and `.md` files (up to **3 MB**).
  - Automatic BOM stripping, line-ending normalization (`\r\n` → `\n`), and clear validation for unsupported formats, empty files, and size limits.
- **Live Text Analytics & Multi-Model Token Comparison**
  - Zero-dependency `O(n)` token estimation tailored for Persian, Latin, and multi-byte Unicode/emoji text.
  - Side-by-side token and context-window usage comparison across **Gemini**, **GPT-4o**, and **Claude**.
- **Hydration-Safe Persistence & RTL Workspace**
  - Persists theme, editor text, and normalization preferences in `localStorage` via React 19 `useSyncExternalStore` with field-by-field validation and cross-tab sync.
  - Built-in **100,000-character storage guard**: oversized texts remain fully editable and analyzable in memory without slowing down the UI or throwing `QuotaExceededError`.
  - Light/dark graphite design system, `Vazirmatn` typography, `tabular-nums`, one-click undo/copy, and `Ctrl+Enter` quick normalization.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, `output: "export"`) & React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4 (`@tailwindcss/turbopack`) & `lucide-react`
- **Testing:** Vitest 5 (53 unit & integration tests across 12 test suites)
- **Hosting:** Cloudflare Workers (Static Assets)

---

## Architecture

Pure business logic lives strictly in `src/lib/` (`.ts` modules with zero React dependencies), cleanly separated from UI components in `src/components/` and orchestration in `src/app/`:

```text
src/
├── app/
│   ├── globals.css          # Light/dark design tokens & RTL typography defaults
│   ├── icon.svg             # Custom SVG favicon
│   ├── layout.tsx           # RTL root layout, Vazirmatn font, SEO & Open Graph metadata
│   └── page.tsx             # Client workspace wiring engines, storage, and UI panels
├── components/
│   ├── TopBar.tsx           # Brand header & theme switcher
│   ├── EditorPanel.tsx      # Textarea, toolbar, drag-and-drop, status deltas & Diff View
│   ├── AnalysisSidebar.tsx  # Live stats, token counter, and normalization rule controls
│   └── ModelComparisonCard.tsx # Multi-model token & context-window comparison
└── lib/
    ├── normalizer/          # characters → digits → zwnj → spacing pipeline (+ tests)
    ├── tokenizer/           # Persian-aware stats, token estimator, model profiles (+ tests)
    ├── diff.ts              # Prefix/suffix-trimmed LCS diff engine with safety cap (+ tests)
    ├── fileImport.ts        # TXT/MD validation & reader with 3 MB limit (+ tests)
    └── storage.ts           # Versioned localStorage store with 100k-char guard (+ tests)
```

---

## Engineering Highlights

- **Zero-Dependency Static Bundle:** Avoids multi-megabyte WASM tokenizer dictionaries so the entire app loads rapidly as static assets while still modeling Persian-vs-Latin tokenization efficiency accurately.
- **ReDoS-Safe & Unicode-Safe Processing:** Uses explicit Unicode ranges, linear regex patterns, and `for...of` code-point iteration so multi-byte characters and emojis are handled cleanly.
- **Defensive Client Storage:** Treats `localStorage` payloads as untrusted `unknown` data, falling back field-by-field on malformed or outdated values without hydration mismatches, and avoids redundant writes via a 100k-char guard.
- **Bounded Diff Performance:** Trims common prefixes/suffixes in `O(n)` and guards the `Int32Array` LCS table against pathological inputs so large pastes never freeze the UI.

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
```

---

## License

MIT