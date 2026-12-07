# Architecture Decision Records (ADR) — CSES Enhanced

## ADR-001: CodeMirror 6 over Monaco Editor
- **Context:** Need an in-browser code editor inside a Chrome MV3 content script on `cses.fi`.
- **Alternatives:** CodeMirror 6 vs. Monaco Editor.
- **Decision:** Use **CodeMirror 6**.
- **Reasoning:** CM6 is ~50–150 KB gzipped, runs on the main thread without Web Workers (avoiding MV3 CSP/worker-path issues), initializes in < 20 ms, and works cleanly inside Shadow DOM. Monaco is 1.5–3+ MB with mandatory Web Workers and global singletons.
- **Consequences:** Syntax highlighting, bracket matching, auto-indent, search/replace, and Vim keymaps are supported; full compiler-grade IntelliSense/LSP is not included.

## ADR-002: Hybrid Live-Node Reparenting + Shadow DOM for Workspace
- **Context:** Need a split-screen workspace on `/problemset/task/{id}` without breaking CSES's KaTeX math rendering or `cses.css` styling.
- **Alternatives:** (1) Full DOM replacement, (2) Pure Shadow DOM for both panes, (3) Extension-owned separate tab, (4) Hybrid live-node reparenting + Shadow DOM editor.
- **Decision:** **Hybrid approach** — move the live `.content` node into the left flex pane and mount React + CodeMirror 6 inside a Shadow DOM host in the right pane.
- **Reasoning:** Preserves KaTeX-rendered math, native links, and `ui.js` listeners on the left while completely isolating Tailwind CSS and CodeMirror 6 styles on the right.
- **Consequences:** Must carefully restore `.content` to `.content-wrapper` when Workspace Mode is toggled off.

## ADR-003: Local-First Storage Split (`chrome.storage` + `IndexedDB`)
- **Context:** Extension stores small boolean settings, ~400 problem records, and potentially large multi-version code drafts and notes.
- **Alternatives:** `chrome.storage.local` only vs. `IndexedDB` only vs. tiered storage.
- **Decision:** Tiered: `Preferences` in `chrome.storage.sync`; `Catalog`/`Progress`/`Bookmarks` in `chrome.storage.local`; `Drafts`/`Notes`/`Submissions` in `IndexedDB`.
- **Reasoning:** Avoids `chrome.storage.sync` 8 KB/item limits and `chrome.storage.local` 10 MB quota pressure from code drafts, while keeping settings synced across Chrome profiles.
- **Consequences:** Requires a unified `StorageService` abstraction in the background/extension context.

## ADR-004: Native Same-Origin Submission Bridge (No Cookie Extraction)
- **Context:** Users want to submit code from the integrated editor to CSES.
- **Alternatives:** (1) Extract `PHPSESSID` and proxy via backend, (2) Native same-origin form/fetch bridge, (3) Clipboard-only helper.
- **Decision:** **Native same-origin form/fetch bridge** with explicit user click, falling back to opening `/problemset/submit/{id}/` if form structure changes.
- **Reasoning:** Strictly adheres to security/privacy rules (no cookie access, no backend, respects CSRF).
- **Consequences:** Exact form field names and `DataTransfer` file-input behavior must be verified in Phase 1 Milestone 0 with a logged-in session.

## ADR-005: Honest Analytics (Observed-Only Heatmap & Explicit `Unknown` Status)
- **Context:** Public `/user/{id}` does not expose per-submission timestamps or solved problem lists.
- **Alternatives:** Guess/scrape aggressively vs. fabricate streaks vs. strictly separate observed data from unknown.
- **Decision:** Distinguish `Unknown` from `Unsolved` when logged out; track activity heatmaps/streaks from **extension-observed submissions** unless authenticated history is verified in Phase 1 M0.
- **Reasoning:** Zero fabricated analytics; transparent data provenance builds user trust.
