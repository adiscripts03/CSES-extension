# Security Architecture & Threat Model — CSES Enhanced

## 1. Manifest V3 Permissions & Justification

| Permission / Field | Value | Justification |
| :--- | :--- | :--- |
| `manifest_version` | `3` | Required Chrome extension standard; strict CSP, no remote code execution. |
| `host_permissions` | `["https://cses.fi/*"]` | Strictly scoped to CSES for content script injection and same-origin form submission. |
| `permissions` | `["storage"]` | Persist user preferences (`sync`), catalog/progress cache (`local`), and local state. |
| **Explicitly Excluded** | `cookies`, `tabs`, `<all_urls>`, `webRequest`, `scripting` (unless needed) | Zero cookie access, zero cross-site tracking, zero password/session extraction. |

---

## 2. Security Boundaries

1. **No Remote Code / No `eval`:** All JS/CSS (including CodeMirror 6 and language modes) is bundled locally in the extension package. MV3 CSP (`script-src 'self'`) is strictly respected.
2. **No Credential or Cookie Handling:** The extension never reads `document.cookie`, never requests `cookies` permission, and never intercepts `/login` form inputs. Authentication is handled 100% by `cses.fi`.
3. **Safe HTML Rendering (XSS Prevention):**
   - Never pass user notes, tags, or CSES-scraped text into `innerHTML` or `dangerouslySetInnerHTML`.
   - Render user notes via React text nodes or a strict Markdown AST renderer (e.g., `react-markdown` without `rehype-raw`).
   - Treat CSES problem titles/categories as untrusted strings (render via `.textContent` or React JSX text interpolation).
4. **Validated Message Passing:**
   - Every `chrome.runtime.onMessage` handler in the background service worker validates `sender.id === chrome.runtime.id` and `sender.origin === 'https://cses.fi'` (for content scripts) plus a strict discriminated-union payload schema.
5. **Submission Safety:**
   - Submissions are **only** triggered by an explicit user click on the Submit button (never on shortcut accidentally without focus/confirmation, or auto-submitted).
   - Language and `taskId` are validated against the current URL (`/problemset/task/{id}`) before submission to prevent submitting to the wrong problem.

---

## 3. Threat Model

| Threat | Impact | Likelihood | Mitigation |
| :--- | :--- | :--- | :--- |
| **XSS via User Notes / Import** | Script execution in extension context | Medium | Strict React text rendering; no `rehype-raw`; validate imported JSON schemas. |
| **Malicious / Compromised Page DOM** | Spoofed problem ID or CSRF manipulation | Low | Extract `taskId` from `window.location.pathname`, not mutable DOM text; use CSES's own `csrf_token` from `/problemset/submit/{id}/`. |
| **Accidental Wrong-Problem Submission** | Wrong verdict on CSES | Medium | Bind editor state strictly to `taskId` from URL; disable Submit button if URL `taskId` != active editor `problemId`. |
| **Storage Corruption / Quota Exhaustion** | Loss of drafts or extension crash | Medium | Schema versioning, runtime validation on read, 512 KB cap per draft, JSON export backup. |
| **Stale Personal Progress** | User misled about solved status | Medium | Separate `Unknown` from `Unsolved`; attach `updatedAt` timestamp and auth state check. |
| **CSES DOM Changes** | Broken workspace or blank page | Medium | Non-destructive live-node reparenting; `ParseResult` validation; automatic fallback to native CSES UI. |
