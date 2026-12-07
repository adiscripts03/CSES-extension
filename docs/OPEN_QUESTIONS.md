# Open Questions & Unverified Items — CSES Enhanced

All items below could not be verified without an authenticated CSES browser session and **must be resolved in Phase 1 Milestone 0** before implementing submission integration or authenticated analytics.

## 1. Authenticated Submission Workflow (`/problemset/submit/{id}/`)
1. **Code Input Mechanism:** Does `/problemset/submit/{id}/` use `<input type="file">` exclusively, or does it also provide a `<textarea>`? If `<input type="file">` only, verify that `DataTransfer` + `File` programmatic assignment passes CSES server-side validation.
2. **Exact Form Field Names:** What are the exact `name` attributes for:
   - CSRF token (`csrf_token`? verified on `/login`, needs verification on `/submit/`).
   - Language `<select>` (and is there a secondary `<select>` for C++ standard / compiler option, e.g., `C++20`, `PyPy3`?).
   - File/code field.
3. **Language Option Values:** Capture the exact `<option value="...">Label</option>` list from a live authenticated `/problemset/submit/{id}/` page to build the dynamic language mapper.
4. **Result & Verdict Flow (`/problemset/result/{sub_id}/`):**
   - Does `POST /problemset/submit/{id}/` redirect (`302`) to `/problemset/result/{sub_id}/`?
   - How does the result page update while judging (`PENDING` -> `READY`)? Does it use `<meta http-equiv="refresh">`, `setTimeout` reload, or XHR polling?
   - What are the exact CSS classes and text strings for verdicts (`ACCEPTED`, `WRONG ANSWER`, `TIME LIMIT EXCEEDED`, `RUNTIME ERROR`, `COMPILE ERROR`)?

## 2. Authenticated Progress & History
5. **`.task-score` Classes:** On `/problemset/` and task sidebars (`.nav.sidebar a > span.task-score.icon`), what exact CSS classes distinguish **Solved** vs **Attempted** vs **Unsolved**?
6. **Logged-In Header Selector:** What is the exact DOM inside `.header .controls` when authenticated (e.g., `a.account` href `/user/{id}` and username text)?
7. **Submission History Availability:** When logged in, does `/problemset/stats/`, `/user/{own_id}`, or `<h4>Your submissions</h4>` in the task sidebar expose:
   - Full historical submission timestamps (for backfilling an activity heatmap)?
   - Or only per-task recent submissions / aggregate counts?
   - Are there pagination limits?

## 3. Product / UX Decisions Needed from Stakeholder
8. **Vim Keymap in V1:** Should `@replit/codemirror-vim` be included in V1 (~40 KB extra) or deferred to V1.1?
9. **Sample Copy Parsing Edge Cases:** For interactive problems (6 tasks in *Interactive Problems*) or problems without `<pre>` under `#example`, should Sample Copy silently omit buttons? (Recommended: Yes.)
10. **Run Button Visibility in V1:** Since local C++/Python/Java execution is Out of Scope for V1, should the toolbar omit the `Run` button in V1 or show it disabled with a `"Coming in V1.1 (Opt-in Runner)"` tooltip? (Recommended: Omit by default in V1 to avoid UI clutter.)
11. **Submit Shortcut Confirmation:** Should `Mod+Shift+Enter` trigger a lightweight confirmation modal (`"Submit to CSES?"`) by default, with a toggle in Shortcut Settings to allow immediate submit? (Recommended: Yes, confirmation on by default.)
