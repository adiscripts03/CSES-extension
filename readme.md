# CSES Enhanced

A local-first Chrome / Edge (Manifest V3) browser extension that turns [cses.fi](https://cses.fi/) into a modern, LeetCode-style competitive programming workspace—without external accounts, subscriptions, or backend servers.

---

## Features

- **LeetCode-Style UI (`leetcodeUi`):** Modern dark theme, card-style problem lists, constraint pills, `#ID` / Category / Acceptance % badges, and `← Prev` / `Next →` problem navigation.
- **Split-Screen Workspace (`splitScreenWorkspace`):** Resizable problem statement on the left (preserving KaTeX math) and a full-height CodeMirror 6 editor aligned to the top-right, with Focus / Full-Screen mode.
- **Integrated CodeMirror 6 Editor (`integratedEditor`):**
  - Syntax highlighting for C++ (default), Python, Java, Rust, and JavaScript.
  - Line numbers, bracket matching, auto-indentation, search/replace, undo/redo, and font-size selector.
  - Built-in **Stopwatch Timer** (click to start/pause, double-click to reset).
- **Run & Submit:**
  - **Run:** Test code against auto-extracted Sample Input or custom `stdin` via Wandbox (`wandbox.org`), with execution time (`ms`) and sample output comparison.
  - **Submit:** Submits directly through CSES's native authenticated submission form (never reads passwords or cookies) and displays the result/verdict link.
- **Templates, Saved Codes & Drafts:**
  - Per-language default templates with `$0` cursor placeholder (inserted only for new drafts).
  - Named **Saved Codes** snippet manager (search, edit, insert, delete with confirmation).
  - Automatic debounced draft saving per problem in IndexedDB with 5-version rolling snapshots.
- **Enhanced Problem Set (`enhancedProblemSet`):** Instant search by title/ID, clickable topic pills across all 18 CSES categories, status filters, sorting, and bookmarks.
- **Productivity & Analytics:** Per-problem plain-text notes, bookmarks, local analytics dashboard, and full JSON export/import backup.
- **Independent Feature Toggles:** Enable or disable any feature from the extension Popup or Settings page.

---

## Installation (From GitHub)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`
- Google Chrome or Microsoft Edge

### 1. Clone & Build
```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
npm install
npm run build
```
This compiles TypeScript and bundles the extension into the `dist/` directory.

### 2. Load into Chrome / Edge
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked**.
4. Select the **`dist/`** folder inside the cloned repository.
5. Visit [https://cses.fi/problemset/](https://cses.fi/problemset/) and open any problem (e.g., `/problemset/task/1068`).

---

## Usage Guide

- **Problem Set (`/problemset/`):** Use the **CSES Enhanced Problem Explorer** bar at the top to search by problem name/ID, click topic pills to filter by category, sort by accepted count or acceptance rate, and bookmark problems.
- **Problem Workspace (`/problemset/task/{id}`):**
  - Drag the vertical divider between the statement and editor to resize panels.
  - Click **Copy** on any Example Input/Output block.
  - Click **Run** to test against the sample input (or enter custom `stdin` in the **Run Output** drawer).
  - Log in to `cses.fi` normally and click **Submit** to submit your code to CSES.
  - Click the **Gear icon** in the editor toolbar to customize Appearance, Editor Settings, Shortcuts, Saved Codes, and `$0` Default Templates.
- **Popup & Dashboard:** Click the extension icon in Chrome's toolbar to toggle features quickly, open the **Analytics Dashboard**, or open **All Settings & Backup** to export/import your local data as JSON.

---

## Default Keyboard Shortcuts

| Action | Default Shortcut |
| :--- | :--- |
| Save Draft Snapshot | `Ctrl/Cmd + S` |
| Submit to CSES (with confirmation) | `Ctrl/Cmd + Shift + Enter` |
| Indent Selection | `Ctrl/Cmd + Shift + F` |
| Search in Editor | `Ctrl/Cmd + F` |
| Toggle Full-Screen Editor | `Ctrl/Cmd + Shift + M` |
| Open Editor Settings | `Ctrl/Cmd + ,` |

All shortcuts can be customized in **Editor Settings → Shortcuts**.

---

## Privacy & Security

- **Local-First Storage:** Drafts, notes, snippets, templates, bookmarks, and analytics stay on your device (`chrome.storage` and `IndexedDB`).
- **Minimal Permissions:** Only `storage` permission and host access to `https://cses.fi/*` and `https://wandbox.org/*` (used only when you click **Run**).
- **No Credential Collection:** Never requests `cookies` permission or intercepts CSES login credentials.

---

## Development & Testing

```bash
npm test       # Run Vitest unit tests (DOM parsers, submission bridge, analytics)
npm run build  # Typecheck (tsc --noEmit) and build production bundle to dist/
```

---

## Releasing a New Version

Releases are automated via [`.github/workflows/release.yml`](.github/workflows/release.yml) whenever you publish a GitHub Release with a `vX.Y.Z` tag.

1. **Update the extension version** in both `public/manifest.json` and `package.json` (e.g., `"0.1.0"` → `"1.0.1"`). The workflow will fail if `public/manifest.json` does not match the release tag.
2. **Commit and push** your changes to `main`:
   ```bash
   git add public/manifest.json package.json
   git commit -m "chore: bump version to v1.0.1"
   git push
   ```
3. **Create a new GitHub Release** on GitHub (**Releases → Draft a new release**).
4. **Create a matching version tag** such as `v1.0.1` (must match `vX.Y.Z`).
5. **Publish the release.** GitHub Actions will automatically check out the tagged commit, run `npm ci`, `npm test`, and `npm run build`, verify `dist/manifest.json`, package `dist/` contents into `cses-enhanced-v1.0.1.zip`, and attach it to the release.
6. **Verify and download:** Open the published release page on GitHub and confirm `cses-enhanced-v1.0.1.zip` appears under **Assets**. Users can download, unzip, and load that folder directly in `chrome://extensions` → **Load unpacked**.

Architecture and design documentation is available in [`docs/`](./docs/).
