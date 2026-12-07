# System Architecture — CSES Enhanced

## 1. Technology Stack Evaluation

| Layer | Choice | Reasoning |
| :--- | :--- | :--- |
| **Extension Standard** | Manifest V3 (Chrome / Edge) | Required by Chrome Web Store; service worker + declarative content scripts. |
| **Language** | TypeScript (strict) | Type-safe message passing, storage schemas, and DOM parser contracts. |
| **UI Framework** | React 18+ | Clean component model for Dashboard, Popup, Settings, and Workspace toolbar. |
| **Build Tool** | Vite + `@crxjs/vite-plugin` (or custom Rollup MV3 config) | Fast HMR in dev, tree-shaken ES modules for content scripts & extension pages. |
| **Styling** | Tailwind CSS (scoped inside Shadow DOM) | Utility-first styling without leaking into or colliding with `cses.css`. |
| **Code Editor** | CodeMirror 6 | ~50–150 KB gzipped, zero Web Workers, MV3 CSP-safe, Shadow DOM compatible. |
| **Storage** | `chrome.storage.sync` + `chrome.storage.local` + IndexedDB | Settings in `sync`; catalog/progress cache in `local`; large drafts/notes/submissions in IndexedDB. |
| **Testing** | Vitest + Playwright | Vitest for DOM parsers (using saved HTML fixtures), schemas, analytics; Playwright for E2E workspace & storage tests. |

---

## 2. High-Level Architecture

```mermaid
flowchart TB
    subgraph CSES["https://cses.fi/* (Page Context)"]
        DOM["CSES Server-Rendered DOM + KaTeX"]
        CS["Content Script Entry (content.ts)"]
        Parser["DOM Parsers (ProblemSet / Task / Auth)"]
        Shadow["Shadow DOM Host (Isolated React + CM6)"]
        SubBridge["Submission Bridge (Native Form / Same-Origin Fetch)"]
    end

    subgraph SW["Background Service Worker (background.ts)"]
        Router["Message Router & Validator"]
        SyncMgr["Catalog & Progress Sync Coordinator"]
        StorageSvc["Storage Service (IDB + chrome.storage)"]
    end

    subgraph Pages["Extension Pages"]
        Popup["Popup (popup.html)"]
        Dashboard["Analytics & Revision Dashboard (dashboard.html)"]
        Settings["Settings & Backup (options.html)"]
    end

    DOM <--> Parser
    CS --> Parser
    CS --> Shadow
    Shadow <--> SubBridge
    CS <-->|"Validated Runtime Messages"| Router
    Pages <-->|"Validated Runtime Messages"| Router
    Router <--> SyncMgr
    Router <--> StorageSvc
```

---

## 3. Component Responsibilities & Boundaries

| Component | Responsibilities | Forbidden Actions |
| :--- | :--- | :--- |
| **Content Script (`content.ts`)** | Reads feature toggles; guards against duplicate injection (`data-cses-enhanced="1"`); initializes enabled modules only. | Never reads cookies; never executes remote code; never modifies DOM if feature is disabled. |
| **DOM Parsers** | Pure functions taking `Document` / `Element` and returning typed DTOs (`ProblemCatalog`, `TaskDetails`, `AuthState`). | No side effects, no storage writes, no network calls. |
| **Workspace & Editor (Shadow DOM)** | Mounts React + CodeMirror 6 inside an open/closed ShadowRoot; handles split-pane resize, toolbar, notes, and draft autosave. | Must not use `eval` or `innerHTML` for user notes. |
| **Submission Bridge** | Detects auth state; transfers CM6 code + selected language into native CSES submission flow upon explicit user click; parses `/problemset/result/{id}/`. | Never auto-submits; never stores/transmits passwords or session cookies. |
| **Background Service Worker** | Central message validation, cross-tab state coordination, IndexedDB/storage orchestration, badge updates. | No DOM access; must be stateless across SW sleep/wake cycles. |
| **Extension Pages (Popup / Dashboard / Settings)** | Popup: quick status & toggles. Dashboard: analytics, heatmap, revision list. Settings: granular feature toggles & JSON export/import. | Never directly scrape CSES via background `fetch` without user context; rely on content script parsers or explicit sync. |

---

## 4. DOM Integration Strategy (Hybrid Approach)

On `/problemset/task/{id}`, CSES renders KaTeX math on `DOMContentLoaded` and attaches `.closeable` handlers in `ui.js`.

**Chosen Strategy: Hybrid Live-Node Reparenting + Shadow DOM Editor**
1. **Do NOT replace `document.body`** or clone `innerHTML` (which breaks KaTeX math and CSES event listeners).
2. Inject a lightweight flex/grid wrapper (`.cses-enh-workspace`) into `.content-wrapper` (or around `.content`).
3. **Move** the existing `.content` node into the left pane (preserving KaTeX DOM and links intact).
4. Mount a `<div id="cses-enh-editor-host">` in the right pane and attach a **ShadowRoot** (`attachShadow({ mode: 'open' })`) containing Tailwind CSS, CodeMirror 6 styles, and the React editor/toolbar/verdict UI.
5. **Cleanup / Toggle Off:** If the user disables Workspace Mode, move `.content` back to `.content-wrapper` and unmount the Shadow host—restoring the exact original CSES layout.
6. **Duplicate Prevention:** Set `document.documentElement.dataset.csesEnhancedInit = 'true'` and check before mounting.

---

## 5. Submission Integration Flow

```mermaid
sequenceDiagram
    actor User
    participant CM6 as CodeMirror 6 (Shadow DOM)
    participant Bridge as Submission Bridge
    participant CSES as cses.fi (/problemset/submit/{id}/)

    User->>CM6: Writes code & selects language
    User->>Bridge: Clicks "Submit to CSES" (explicit action)
    Bridge->>CSES: Same-origin GET /problemset/submit/{id}/
    alt Session Expired / 404 / Redirect to /login
        CSES-->>Bridge: 404 or /login HTML
        Bridge-->>User: Show "Please log in to CSES" + link to /login
    else Authenticated Form Returned
        CSES-->>Bridge: HTML with csrf_token & <select> options
        Bridge->>Bridge: Build FormData / DataTransfer File + csrf_token + lang
        Bridge->>CSES: Same-origin POST /problemset/submit/{id}/
        CSES-->>Bridge: Redirect to /problemset/result/{sub_id}/
        Bridge->>Bridge: Observe/poll result page for verdict
        Bridge-->>User: Display Verdict + save SubmissionRecord locally
    end
```

*Note: Exact `<form>` field names (`csrf_token`, `file` vs `code`, `lang`, `option`) and `/problemset/result/{sub_id}/` polling behavior are marked for Phase 1 Milestone 0 authenticated verification.*

---

## 6. Error Handling & Graceful Degradation

- **Selector Misses:** All DOM parsers validate extracted fields and return structured `ParseResult<T>` (`ok: true | false`, `warnings[]`). If CSES changes a selector, the affected enhancement aborts cleanly and leaves the native CSES page intact.
- **Storage Quota / IDB Errors:** Wrap all storage operations in `try/catch`; surface non-blocking toast warnings if quota is exceeded; never crash the page.

---

## 7. Editor Subsystem Architecture (Toolbar, Templates, Snippets, Shortcuts)

- **Toolbar & Settings Isolation:** All editor toolbar controls (Language, Font Size, Format/Indent, Undo/Redo, Reset, Settings, Submit) and the 6-section Editor Settings Drawer live inside the Shadow DOM React tree.
- **Run vs. Submit Separation:** `SubmissionBridge` handles **only** legitimate CSES submissions (`/problemset/submit/{id}/`). Any future `Run` capability (V1.1) will live behind a separate `ExecutionRunner` interface (disabled/omitted in V1) so execution never triggers a CSES submission.
- **Template Resolution (`$0` Placeholder):** When opening `/problemset/task/{id}`, `DraftService` checks IndexedDB `drafts` first. Only if **no** draft exists for `problemId` does it load the `CodeTemplate` for the active language, locate the first `$0` token, strip `$0`, and initialize CodeMirror 6 with `EditorSelection.cursor(offset)`.
- **Saved Codes vs. Drafts:** `SavedSnippets` are stored in a dedicated IndexedDB store (`snippets`) and are inserted at the current cursor or via explicit "Replace editor" confirmation—never mutating `drafts` automatically until the user edits or saves.
- **Shortcut Registry:** Keybindings are registered via a single CM6 `keymap` compartment reconfigured dynamically from `Preferences.shortcuts`. Destructive/irreversible actions (`Submit`, `Reset`) require either a non-ambiguous chord (e.g., `Mod-Shift-Enter` for Submit) **plus** an optional/configurable confirmation prompt, and never override reserved browser chords (`Mod-T`, `Mod-W`, `Mod-L`, `Mod-R`).
