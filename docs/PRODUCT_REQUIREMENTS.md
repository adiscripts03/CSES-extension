# Product Requirements Document (PRD) — CSES Enhanced

## 1. Product Vision
**CSES Enhanced** transforms `https://cses.fi/` into a modern, local-first competitive programming workspace directly inside Chrome (Manifest V3), preserving 100% of CSES's original functionality without requiring external accounts, subscriptions, or a backend server.

## 2. Goals & Non-Goals

### Goals
- Provide a split-screen problem-solving workspace (problem statement left, CodeMirror 6 editor right).
- Modernize the `/problemset/` page with search, filtering, sorting, bookmarks, and topic progress.
- Enable native CSES code submission from the integrated editor (pending authenticated form verification).
- Persist code drafts, personal notes, bookmarks, and custom tags locally.
- Offer independent feature toggles so users control every enhancement.
- Provide honest, non-fabricated analytics based strictly on observed/parsed CSES data.

### Non-Goals (V1)
- No backend server, user accounts, or cloud sync.
- No remote code execution / online judge proxy (e.g., no sending user code to third-party APIs).
- No scraping other users' private data or bypassing CSES authentication.
- No fabricated submission verdicts, fake acceptance rates, or guessed solved statuses.

---

## 3. Core User Journeys

1. **Discover & Filter Problems:** User visits `/problemset/`, searches by title/ID, filters by status (`Solved`, `Attempted`, `Unsolved`, `Bookmarked`) or category, and views topic-wise progress bars.
2. **Solve in Split-Screen Workspace:** User opens `/problemset/task/{id}`, toggles Workspace Mode, reads the KaTeX-rendered statement on the left, copies sample input in one click, and writes C++/Python/Java in CodeMirror 6 on the right with automatic local draft saving.
3. **Submit to CSES:** User selects a language (dynamically matched to CSES), clicks **Submit**, and views the judging status/verdict without leaving the workspace (or via graceful fallback to native submit).
4. **Review & Revise:** User adds Markdown/plain-text notes, bookmarks problems for revision, and views local analytics (solved count by topic, extension-observed activity heatmap, streaks) in the Dashboard.
5. **Customize Experience:** User opens the Extension Popup or Settings page to toggle individual features (e.g., keep Dark Mode and Sample Copy on, turn Split-Screen off).

---

## 4. Functional Requirements & Dependencies

| ID | Feature | Description | Dependencies |
| :--- | :--- | :--- | :--- |
| **FR-01** | Enhancement Engine | Independent boolean toggles for every feature, persisted in `chrome.storage.sync`. | None (Core) |
| **FR-02** | Catalog Parser | Extracts 18 categories and 400+ problems from `/problemset/` DOM. | None |
| **FR-03** | Enhanced Problem Set | Search, category filter, status filter, sort by ID/title/accepted count, progress bars. | FR-01, FR-02 |
| **FR-04** | Personal Status | Assigns `Solved`, `Attempted`, `Unsolved`, or `Unknown` based strictly on authenticated DOM evidence. | FR-02, Auth State |
| **FR-05** | Split-Screen Workspace | Resizable left (statement) / right (editor) layout, collapse/expand, focus mode, narrow-screen fallback. | FR-01 |
| **FR-06** | Integrated Editor & Toolbar | CodeMirror 6 with line numbers, bracket matching, auto-indent, search/replace, undo/redo, reset, font-size selector, dynamic CSES language selector, and dedicated toolbar. | FR-01, FR-05 |
| **FR-06b** | Editor Settings Panel | Dedicated 6-section settings drawer/modal: Appearance, Editor Settings (minimap, line numbers, wrapping), Shortcut Settings, Editor UI layout, Manage Saved Codes, Default Code Templates. | FR-06 |
| **FR-06c** | Default Code Templates | Per-language editable templates with `$0` cursor placeholder, save/reset; auto-inserted only when creating a new problem draft (never overwrites existing drafts or saved solutions). | FR-06b, FR-07 |
| **FR-06d** | Saved Codes Manager | Named code snippets organized by language: create, view, edit, search, insert into editor, and delete with confirmation; stored locally distinct from drafts and templates. | FR-06b |
| **FR-06e** | Configurable Shortcuts | Customizable keybindings for Run (if enabled), Submit (with confirmation/non-ambiguous chord), Save draft, Indent/Format, Search, Full-screen, and Editor Settings; avoids browser/CSES conflicts. | FR-06b |
| **FR-07** | Draft Management | Debounced autosave per `taskId` in IndexedDB, restore on reload, reset to template/blank with confirmation. | FR-06 |
| **FR-08** | Sample Copy | One-click copy buttons on `<pre>` sample blocks inside `#example`. | FR-01 |
| **FR-09** | Submission Integration | Transfers editor code + language to native CSES submission flow on explicit user click; displays status/verdict. | FR-06, Auth State |
| **FR-10** | Productivity (Notes/Bookmarks) | Per-problem notes, bookmarks, custom tags, revision list stored locally. | FR-01, FR-02 |
| **FR-11** | Analytics Dashboard | Topic completion, language breakdown, observed activity heatmap & streaks (strictly separating observed vs unknown). | FR-02, FR-04, FR-09 |
| **FR-12** | Popup & Settings | Quick navigation, auth status indicator, feature toggles, JSON export/import backup. | FR-01 |

---

## 5. Non-Functional Requirements

- **Performance:** Content script initialization < 50 ms; CodeMirror 6 mount < 100 ms; zero layout shift when features are disabled.
- **Reliability:** No duplicate UI injection on back/forward navigation; zero draft loss across browser restarts; graceful degradation if CSES updates its DOM.
- **Security & Privacy:** Manifest V3; host permissions restricted to `https://cses.fi/*`; no `cookies` permission; no `eval` or remote code; all notes sanitized before rendering.
- **Compatibility:** Chrome 116+ (primary), Microsoft Edge (Chromium MV3 compatible).

---

## 6. Acceptance Criteria (Summary)
- Disabling a feature in Settings immediately prevents its UI/scripts from modifying CSES pages on next load (or live via message).
- Opening any `/problemset/task/{id}` in Workspace Mode preserves all KaTeX math expressions and original CSES links.
- Typing in CodeMirror 6 and closing the tab restores the exact draft upon reopening.
- When logged out, all personal progress statuses explicitly show `Unknown` (never `Unsolved`).
