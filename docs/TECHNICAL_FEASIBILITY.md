# Technical Feasibility Assessment

This document classifies every major proposed feature of **CSES Enhanced** based on live inspection of `https://cses.fi/`, Manifest V3 constraints, and browser security boundaries.

**Classification Key:**
- **Feasible:** Verified against live CSES DOM and standard Chrome MV3 APIs.
- **Feasible with Limitations:** Achievable, but constrained by CSES architecture, unverified authenticated DOM, or MV3 boundaries.
- **Unverified:** Depends on authenticated CSES pages that could not be inspected in an unauthenticated environment.
- **Not Feasible:** Blocked by CSES server data availability or strict product/security rules.

---

## 1. Feature-by-Feature Feasibility Matrix

| Feature | Classification | Evidence / Basis | Key Risks & Mitigations |
| :--- | :--- | :--- | :--- |
| **Catalog Extraction (Problem Set)** | **Feasible** | Verified `/problemset/` DOM (`h2` + `ul.task-list > li.task`), 400 tasks, 18 categories. | CSES may add categories/tasks. Use dynamic DOM parsing, not hardcoded lists. |
| **Enhanced Problem Set UI** | **Feasible** | Full catalog + search/filter/sort can run client-side in content script or Shadow DOM. | Must preserve original links and avoid breaking CSES navigation. |
| **Independent Feature Toggles** | **Feasible** | `chrome.storage.sync` / `local` + modular feature registry. | Disabled features must not inject DOM or attach listeners. |
| **Dark Mode** | **Feasible** | CSES already has native `/darkmode` (`cses-dark.css?1`, `ui.js`); extension UI can match via Shadow DOM CSS variables. | Extension dark theme must sync with CSES's `theme-changed` event or override cleanly. |
| **Sample Input/Output Copy** | **Feasible** | Verified `<h1 id="example">` + `<pre>` blocks on all 4 inspected task pages. | Some problems may have multiple examples; iterate all `<pre>` under `#example`. |
| **Split-Screen Workspace** | **Feasible with Limitations** | `.content` and `.md` can be reparented into a flex/grid split container on `/problemset/task/{id}`. | **Risk:** Breaking KaTeX math or CSES CSS. **Mitigation:** Move live DOM nodes (do not clone `innerHTML` before KaTeX) and isolate editor UI in Shadow DOM. |
| **Integrated Editor (CodeMirror 6)** | **Feasible** | CM6 is modular (~50–150 KB gzipped), runs on main thread without Web Workers, MV3 CSP-compliant. | No compiler/IntelliSense locally; provide syntax highlighting, bracket matching, search/replace, keymaps only. |
| **Local Draft Persistence** | **Feasible** | IndexedDB + `chrome.storage.local` with debounced autosave per `taskId`. | Large files or quota limits; cap draft size and prune old versions. |
| **Notes, Bookmarks & Tags** | **Feasible** | Purely local-first data keyed by `taskId` in IndexedDB / `chrome.storage.local`. | Notes must be rendered safely (no raw `innerHTML`, sanitize/escape). |
| **Native CSES Submission Integration** | **Unverified / Feasible with Limitations** | `/problemset/submit/{id}/` returns 404 when logged out. CSES natively uses a form (likely `<input type="file">` + `<select>` + `csrf_token`). | **Risk:** If CSES uses `<input type="file">`, `DataTransfer` API is needed to attach code as a `File`. **Fallback:** Open `/problemset/submit/{id}/` with copied code + clear paste/upload helper. |
| **Live Verdict Tracking** | **Unverified / Feasible with Limitations** | Result page `/problemset/result/{id}/` is auth-gated. | **Risk:** Polling/DOM structure unknown until auth inspection. **Fallback:** Redirect/open result tab natively and parse verdict once loaded. |
| **Personal Status (Solved/Attempted)** | **Unverified** | `<span class="task-score icon ">` exists on `/problemset/` and task sidebar, but logged-in classes are unverified. | Must distinguish `Unknown` (logged out / unparsed) from `Unsolved`. |
| **Topic-Wise Progress** | **Unverified / Feasible with Limitations** | Depends on pairing `/problemset/` categories with authenticated `.task-score` status. | Only accurate when user is logged in and `/problemset/` has been parsed. |
| **Activity Heatmap & Streaks** | **Feasible with Limitations** | Public `/user/{id}` only shows `First submission`, `Last submission`, and total count—no per-day history. | **Limitation:** Full historical backfill is likely **Not Feasible** unless an auth page exposes all timestamps. **Design:** Track extension-observed submissions locally + clearly label scope. |
| **In-Browser Code Execution (`Run`)** | **Out of Scope (V1) / Feasible with Limitations (V1.1)** | See Section 4 below: WASM C++ toolchains are 30–100+ MB (`wasm-unsafe-eval` + memory limits); Pyodide is 10–30+ MB; remote runners (Piston/Judge0) send code off-device. | **V1 Decision:** Keep `Run` and `Submit` strictly distinct. Omit/disable `Run` in V1 (with no fake timer); optionally add opt-in remote runner or user-configured local bridge in V1.1. |
| **Editor Minimap (`@replit/codemirror-minimap`)** | **Feasible with Limitations** | Lightweight CM6 extension, but adds DOM/layout overhead on very large files or with line wrapping enabled. | Lazy-load only when enabled in Editor Settings; default **Off** for optimal performance. |
| **Default Templates (`$0`) & Saved Snippets** | **Feasible** | Purely local IndexedDB + CM6 cursor selection (`EditorSelection.cursor(pos)`). | Never overwrite existing problem drafts when inserting or editing templates. |

---

## 2. Deep Dive: CodeMirror 6 vs. Monaco Editor

| Criterion | CodeMirror 6 | Monaco Editor |
| :--- | :--- | :--- |
| **Bundle Size (Gzipped)** | ~50–150 KB (tree-shaken) | ~1.5–3+ MB (plus language workers) |
| **MV3 CSP Compatibility** | **High:** Runs on main thread; no Web Workers required. | **Low/Complex:** Requires external Web Workers (`editor.worker.js`, etc.) and `web_accessible_resources` / CSP workarounds in content scripts. |
| **Startup Latency** | < 20 ms | 200–500+ ms (noticeable lag on page load) |
| **Language Support** | `@codemirror/lang-cpp`, `lang-java`, `lang-python`, `lang-rust`, `lang-javascript`, `legacy-modes` (Haskell, Pascal, Ruby, Scala, etc.) | Built-in Monarch tokenizers for many languages, but overkill without LSP. |
| **Customization** | Facet/Extension system, clean CSS-in-JS theming, Shadow DOM friendly. | Global singleton configuration (`monaco.editor`), harder to isolate inside Shadow DOM. |
| **Offline Availability** | 100% bundled in extension. | 100% bundled, but bloats extension zip. |

**Recommendation:** **CodeMirror 6** is the clear architectural winner for a Chrome MV3 content-script workspace.

---

## 3. Deep Dive: Submission Integration Strategy

Since CSES has no public submission API, the extension must use the **official CSES submission form** while respecting CSRF and session boundaries:
1. **Never** extract `PHPSESSID` cookies or credentials.
2. **Never** auto-submit without an explicit user click on "Submit".
3. **Strategy (To Verify in Phase 1 M0):**
   - Option A (Preferred if `/problemset/submit/{id}/` is accessible via same-origin `fetch` from content script): Fetch `/problemset/submit/{id}/` HTML with `credentials: 'same-origin'` to read the `csrf_token` and dynamic `<select>` language options, or embed/open the native form, populate `<input type="file">` via `DataTransfer` (or `<textarea>` if present), and submit via normal form POST / `fetch` following redirect to `/problemset/result/{sub_id}/`.
   - Option B (Fallback): Navigate or use a hidden/visible native form frame on `/problemset/submit/{id}/`, populate fields via DOM, and trigger `.submit()` on user click.
4. **Failure Modes:** Session expired (redirect to `/login` or 404), CSRF mismatch, or CSES form DOM change. All must fail gracefully with a clear message and a direct link to the native `/problemset/submit/{id}/` page.

---

## 4. Deep Dive: Code Execution (`Run`) Architecture

**Classification:** **Out of Scope for V1** (Local-only core) / **Feasible with Limitations (V1.1 Opt-In)**

1. **WebAssembly-Based Execution:**
   - **C/C++ (`86.43%` of CSES submissions):** Full Clang/LLVM WASM toolchains (Emscripten) weigh **30–100+ MB**, require `'wasm-unsafe-eval'` in MV3 CSP, have multi-second cold starts, and lack standard competitive programming headers like `<bits/stdc++.h>` without custom sysroots.
   - **Python (`7.78%`):** Pyodide weighs **10–30+ MB** compressed and requires `'wasm-unsafe-eval'` + Worker isolation.
   - **Java (`4.29%`):** Browser JVM runtimes (CheerpJ/TeaVM) are multi-MB and complex to match OpenJDK 11 parity.
2. **Existing Browser-Compatible Runtimes:** Only JavaScript/Node-like subsets run natively in a sandboxed iframe/Web Worker without multi-MB WASM, covering `< 0.1%` of CSES usage.
3. **Remote Execution Services (Piston, Judge0, Wandbox):** Technically capable of running C++20/Python3/Java, but require external `host_permissions`, transmit user source code to third-party servers, and depend on rate-limited public APIs with no SLA.
4. **Security & Sandboxing:** Any WASM/JS runner must execute inside a **Web Worker** or **MV3 Sandboxed Iframe** (`"sandbox"` manifest key) with strict execution timeouts to kill infinite loops (`while(true)`). Remote runners require explicit opt-in consent and domain disclosure.
5. **V1 Recommendation:** Keep **Run** and **Submit** strictly separated. Omit active code execution (and the execution timer) from V1 to preserve the < 1 MB extension footprint and zero-external-transmission privacy guarantee. Design the toolbar and `ExecutionRunner` interface cleanly so V1.1 can add an opt-in remote runner (e.g., user-configured Piston/Judge0 endpoint) without refactoring.
