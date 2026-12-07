# Implementation Roadmap — CSES Enhanced

Each milestone is small, independently testable, and gated by clear acceptance criteria.

---

## Milestone 0: Authenticated Site Verification & Fixtures (Pre-Code)
- **Objective:** Resolve all items in `docs/OPEN_QUESTIONS.md` using a legitimate logged-in CSES session and save sanitized HTML fixtures.
- **Dependencies:** None.
- **Tasks:**
  1. Inspect `/problemset/` while logged in; record `.task-score` classes for solved/attempted/unsolved.
  2. Inspect `/problemset/submit/1068/` while logged in; record form `action`, `csrf_token`, `lang`/`option` `<select>`s, and file/textarea fields.
  3. Submit a test solution manually and inspect `/problemset/result/{id}/` during `PENDING` and final verdict.
  4. Inspect `/problemset/stats/` and own `/user/{id}` to verify if historical timestamps are exposed.
- **Acceptance Criteria:** `docs/OPEN_QUESTIONS.md` items 1–7 answered with sanitized HTML fixtures in `tests/fixtures/`.

---

## Milestone 1: Extension Skeleton, Build Pipeline & Enhancement Engine
- **Objective:** Set up MV3 Vite + TypeScript + React + Tailwind project, StorageService, and independent feature toggle engine.
- **Dependencies:** M0.
- **Expected Modules:** `manifest.json`, `src/shared/preferences.ts`, `src/shared/storage.ts`, `src/background/index.ts`, `src/options/*`, `src/popup/*`.
- **Tests:** Vitest unit tests for `Preferences` validation, migration, and defaults.
- **Acceptance Criteria:** Extension loads in Chrome; Popup & Settings toggles persist across browser restarts; disabled features inject zero DOM.

---

## Milestone 2: DOM Parsers & Enhanced Problem Set
- **Objective:** Implement pure DOM parsers for `/problemset/` and auth state, plus the Enhanced Problem Set UI.
- **Dependencies:** M1.
- **Expected Modules:** `src/parsers/problemset.ts`, `src/parsers/auth.ts`, `src/content/problemset/ProblemSetEnhancer.tsx`.
- **Tests:** Vitest parser tests against real HTML fixtures (400 tasks, 18 categories, logged-in vs logged-out).
- **Acceptance Criteria:** Search, category/status filters, sorting, and topic progress bars render accurately; logged-out status always shows `Unknown`.

---

## Milestone 3: Split-Screen Workspace & CodeMirror 6 Editor
- **Objective:** Implement hybrid live-node reparenting workspace on `/problemset/task/{id}`, Shadow DOM host, CodeMirror 6, editor toolbar, 6-section Editor Settings drawer, per-language `$0` templates, named Saved Codes manager, configurable shortcuts, and IndexedDB draft persistence.
- **Dependencies:** M1.
- **Expected Modules:** `src/content/workspace/WorkspaceMount.ts`, `src/content/workspace/EditorPane.tsx`, `src/content/workspace/EditorToolbar.tsx`, `src/content/workspace/EditorSettingsModal.tsx`, `src/content/workspace/SavedCodesManager.tsx`, `src/content/workspace/SampleCopy.ts`, `src/shared/idb.ts`.
- **Tests:** Playwright E2E test verifying KaTeX preservation, panel resize persistence, `$0` template insertion on new draft only, saved snippet CRUD + confirmation, shortcut conflict/submit safety, draft autosave/restore across reload, and clean unmount on toggle-off.
- **Acceptance Criteria:** Workspace renders statement left / CM6 right; resize & full-screen focus mode work; templates never overwrite existing drafts; drafts survive browser restart; < 100 ms editor mount.

---

## Milestone 4: Native Submission Bridge & Verdict Panel
- **Objective:** Connect CM6 + dynamic language selector to native CSES submission flow and display live verdicts.
- **Dependencies:** M0, M3.
- **Expected Modules:** `src/content/submission/SubmissionBridge.ts`, `src/content/workspace/VerdictDrawer.tsx`.
- **Tests:** Vitest tests for form parsing & `DataTransfer` builder; Playwright mocked-response tests for session expiry, CSRF error, and verdict polling.
- **Acceptance Criteria:** Explicit Submit click sends code via native CSES flow, polls/reads result, records `SubmissionRecord` in IndexedDB, and falls back gracefully on session expiry.

---

## Milestone 5: Productivity (Notes, Bookmarks) & Analytics Dashboard
- **Objective:** Add per-problem notes, bookmarks/tags, and the standalone Analytics Dashboard + JSON export/import.
- **Dependencies:** M2, M3, M4.
- **Expected Modules:** `src/content/workspace/NotesPanel.tsx`, `src/dashboard/Dashboard.tsx`, `src/shared/analytics.ts`, `src/shared/backup.ts`.
- **Tests:** Vitest tests for streak/heatmap calculations, XSS-safe note rendering, and JSON export/import round-trip.
- **Acceptance Criteria:** Notes/bookmarks persist locally; Dashboard displays topic completion and observed-only heatmap; full JSON backup/restore works.

---

## Milestone 6: Hardening, Performance Audit & Release Prep
- **Objective:** Measure bundle size, startup latency, and reliability across Chrome & Edge.
- **Dependencies:** M1–M5.
- **Tasks:** Bundle audit (`vite-bundle-visualizer`), CSP audit, E2E regression suite, Chrome Web Store metadata & privacy disclosure alignment.
- **Definition of Done:** All Vitest & Playwright suites pass; zero `eval`/unsafe `innerHTML`; < 150 KB CM6 gzipped footprint; permissions strictly `storage` + `https://cses.fi/*`.
