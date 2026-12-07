# UI/UX Specification — CSES Enhanced

## 1. Design System

- **Direction:** Compact, keyboard-friendly developer tool inspired by Linear and modern IDEs. Dark-first with full Light theme support (syncing with CSES's `theme-changed` event or user override).
- **Color Tokens (CSS Custom Properties inside Shadow DOM):**
  - `--bg-surface`: `#0f1117` (Dark) / `#ffffff` (Light)
  - `--bg-elevated`: `#161922` (Dark) / `#f6f8fa` (Light)
  - `--border-subtle`: `#262b36` (Dark) / `#d0d7de` (Light)
  - `--text-primary`: `#e6edf3` (Dark) / `#1f2328` (Light)
  - `--text-muted`: `#8b949e` (Dark) / `#656d76` (Light)
  - `--accent-primary`: `#3fb950` (Subtle green for Solved / primary progress)
  - `--accent-warn`: `#d29922` (Attempted)
  - `--accent-danger`: `#f85149` (Error / Rejected)
- **Typography:** System UI sans (`Inter, -apple-system, sans-serif`) for controls; `JetBrains Mono, ui-monospace, monospace` for code and sample blocks.
- **Motion:** Minimal (`120ms ease` for panel/drawer transitions; zero decorative animations).

---

## 2. Screen Specifications

### 2.1 Split-Screen Workspace (`/problemset/task/{id}`)

```
+-----------------------------------------------------------------------+
| CSES Header (Preserved)              [Workspace: ON] [Focus] [Settings]|
+-----------------------------------+-----------------------------------+
| LEFT PANE (Default 45%, min 320px)| RIGHT PANE (Default 55%, min 360px)|
|                                   | [Lang v][Font 14px][Undo][Redo]   |
| # Weird Algorithm                 | [Indent][Reset][Snippets][Gear]   |
| Time: 1.00 s | Memory: 512 MB     | [Run (V1.1 Opt-in/Off)] [Submit]  |
|                                   |-----------------------------------|
| Problem statement (native .md     |  1 | #include <bits/stdc++.h>     |
| with KaTeX math preserved)        |  2 | using namespace std;         |
|                                   |  3 | int main() {                 |
| Example                           |  4 |     ...                      |
| Input:          [Copy]            |  5 | }                            |
| +----------------------+          |                                   |
| | 3                    |          |-----------------------------------|
| +----------------------+          | [Verdict / Notes / Drafts Tabs]   |
|                                   | Status: Saved locally 2s ago      |
+-----------------------------------+-----------------------------------+
```

- **Editor Toolbar:**
  - Left group: Programming Language selector (dynamically populated from CSES), Font-size selector (`12px–24px`), Undo/Redo, Indent/Format utility, Reset (with confirmation dialog).
  - Right group: Saved Codes quick-insert, Editor Settings gear button, **Run** (hidden or disabled with V1.1 badge in V1; never includes a fake timer), and **Submit** (primary green CTA, strictly separate from Run).
- **Editor Settings Panel (6-Section Drawer/Modal):**
  1. **Appearance:** Theme (Sync with CSES / Dark / Light), font family, font size, line height, tab size (`2` / `4`).
  2. **Editor Settings:** Line numbers, line wrapping, bracket matching, auto-indent, minimap toggle (default Off; lazy-loaded).
  3. **Shortcut Settings:** Configurable keybindings with conflict detection against browser/CSES shortcuts; Submit shortcut requires confirmation or non-ambiguous chord (`Mod+Shift+Enter`).
  4. **Change Editor UI:** Default split ratio, toolbar compactness, status bar visibility, full-screen toggle behavior.
  5. **Manage Saved Codes:** Searchable list of named snippets grouped by language; create, view, edit, insert into editor, and delete (with confirmation).
  6. **Default Code Template:** Per-language template editor supporting `$0` cursor placeholder, Save, and Reset to default; applies only to new drafts.
- **Resize & Scroll Behavior:** Draggable 4px vertical splitter between Left and Right panes (`splitRatio` `0.25–0.75`); independent vertical scrolling per pane (`overflow-y: auto`); horizontal scroll or soft wrap inside CM6 based on user setting.
- **Focus / Full-Screen Mode:** Collapses the left statement pane (and CSES sidebar) to give the editor 100% width/height, with a floating/toolbar toggle (`Esc` or shortcut) to restore split view.
- **Narrow Viewport Fallback (`< 960px`):** Automatically stacks panes vertically (Statement on top, Editor below) or provides a `[Statement | Editor]` tab switcher.
- **Sample Copy Buttons:** Injected adjacent to each `<pre>` inside `#example`; copies raw text and shows `"Copied"` for 1.5s.
- **Submission & Verdict Panel:** Docked collapsible bottom drawer in the right pane showing live submission state (`Submitting...` -> `Judging...` -> `ACCEPTED` / `WRONG_ANSWER` / error + link to native CSES result).

### 2.2 Enhanced Problem Set (`/problemset/`)
- **Top Control Bar:** Search input (matches title or ID), Category dropdown, Status filter (`All`, `Solved`, `Attempted`, `Unsolved`, `Bookmarked`, `Unknown`), Sort (`Default`, `Accepted Count`, `Acceptance %`).
- **Topic Progress Cards / Bars:** Compact progress bar per `<h2>` category showing `solved / total` (only when authenticated; shows `"Login to track"` when `Unknown`).
- **Row Enhancements:** Preserves original `<a href="/problemset/task/{id}">` link, adds Bookmark star toggle and Tag pills.

### 2.3 Extension Popup (`popup.html`, 360px × 480px)
- Header with extension status & CSES auth state (`Logged in` vs `Not logged in`).
- Quick links: Open CSES Problem Set, Open Analytics Dashboard, Open Settings.
- Top 5 quick feature toggles (Workspace Mode, Enhanced Problem Set, Dark Mode Sync, Sample Copy, Notes).

### 2.4 Analytics Dashboard (`dashboard.html`)
- **Summary Cards:** Total Solved, Attempted, Observed Submissions, Current/Longest Streak (with explicit badge: *"Based on extension-observed submissions"*).
- **Topic-Wise Completion:** Horizontal bar chart across all 18 CSES categories.
- **Activity Heatmap:** 52-week calendar grid of observed submissions.
- **Revision & Bookmarks Table:** Filterable list of bookmarked problems, tags, and note snippets.

### 2.5 Settings Page (`options.html`)
- Granular toggle switches for all 13 features in `Preferences.features`.
- Editor preferences (font size, tab size, Vim/Default keymap, line wrapping).
- Data Management: Export JSON backup, Import JSON backup, Clear Drafts / Reset Settings.

---

## 3. Empty, Loading, and Error States

- **Logged Out / Unknown Status:** Problem set & dashboard clearly display `"Sign in on cses.fi to sync solved status"` with a direct link to `https://cses.fi/login`. Never show `0%` as if all problems are unsolved without clarifying auth state.
- **DOM Selector Mismatch:** Show a non-intrusive banner: `"CSES page layout changed — some enhancements paused. Native CSES remains active."`
- **Submission Error / Session Expired:** Show inline error in Verdict Panel with `"Open native CSES submit page"` fallback button.
