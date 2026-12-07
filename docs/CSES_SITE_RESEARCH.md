# CSES Site Research & DOM Discovery

**Research Date:** 2026-12-07  
**Target:** `https://cses.fi/`  
**Inspection Mode:** Unauthenticated HTTP inspection of live public pages.  
**Authenticated Session Available:** No (all authenticated-only behaviors are explicitly marked **Unverified** below).

---

## 1. Platform & Technical Stack Observations

From HTTP response headers and HTML source of `https://cses.fi/`:
- **Web Server:** `Apache/2.4.58 (Ubuntu)`
- **Backend / Session:** Server-rendered PHP (`Set-Cookie: PHPSESSID=...; path=/`), `Cache-Control: no-store, no-cache, must-revalidate`.
- **Rendering Model:** Traditional Multi-Page Application (MPA) with full-page navigations (no SPA client-side router).
- **Client-Side Libraries:**
  - `/cses.css?1` (light theme) and `/cses-dark.css?1` (dark theme, `rel="stylesheet alternate"`).
  - `/ui.js` (theme toggle via `/darkmode?noredir=true&set=...`, dispatches `theme-changed` event, handles `.closeable` / `.close-trigger`).
  - `/lib/fontawesome/css/all.min.css` (icons).
  - `/lib/katex/katex.min.js`, `/lib/katex/katex.min.css`, `/lib/katex/contrib/copy-tex.min.js` (client-side math rendering on `DOMContentLoaded`).
  - `/lib/google-code-prettify/run_prettify.js`.

---

## 2. Pages Inspected

| Page | URL | HTTP Status (Unauth) | Purpose |
| :--- | :--- | :--- | :--- |
| Homepage | `https://cses.fi/` | `200 OK` | Entry point, navigation, announcements |
| Problem Set | `https://cses.fi/problemset/` | `200 OK` | Full problem catalog (400 tasks across 18 categories) |
| Task 1068 | `https://cses.fi/problemset/task/1068` | `200 OK` | Introductory Problems (*Weird Algorithm*) |
| Task 1640 | `https://cses.fi/problemset/task/1640` | `200 OK` | Sorting and Searching (*Sum of Two Values*) |
| Task 1633 | `https://cses.fi/problemset/task/1633` | `200 OK` | Dynamic Programming (*Dice Combinations*) |
| Task 1192 | `https://cses.fi/problemset/task/1192` | `200 OK` | Graph Algorithms (*Counting Rooms*) |
| Task Stats | `https://cses.fi/problemset/stats/1068/` | `200 OK` (gated message) | Returns `"Please login to see the statistics"` |
| Problemset Stats | `https://cses.fi/problemset/stats/` | `200 OK` (gated message) | Returns `"Please login to see the statistics"` |
| Global Stats | `https://cses.fi/stats` | `200 OK` | Monthly submission totals, top 10 countries, language popularity |
| Login | `https://cses.fi/login` | `200 OK` | Login form with `csrf_token`, `nick`, `pass` |
| Public User Profile | `https://cses.fi/user/1` | `200 OK` | Public summary (`pllk`): submission count, first/last date, language table |
| Submit Page | `https://cses.fi/problemset/submit/1068/` | `404 Not Found` | Gated when unauthenticated |

---

## 3. Problem Set (`/problemset/`) Analysis

### 3.1 HTML Structure (Sanitized Example)

```html
<div class="content">
  <h2>General</h2>
  <ul class="task-list">
    <li class="text"><a href="/problemset/text/2433">Introduction</a></li>
    <li class="link"><a href="https://cses.fi/register/?open">Create new account</a></li>
    <li class="link"><a href="https://cses.fi/problemset/stats/">Statistics</a></li>
  </ul>

  <h2>Introductory Problems</h2>
  <ul class="task-list">
    <li class="task">
      <a href="/problemset/task/1068">Weird Algorithm</a>
      <span class="detail">185907 / 194042</span>
      <span class="task-score icon "></span>
    </li>
    ...
  </ul>
</div>
```

### 3.2 Observed Catalog Metrics
- **Non-task section:** `General` (0 tasks; contains `li.text` and `li.link`).
- **18 Problem Categories (400 tasks total as of 2026-12-07):**
  1. Introductory Problems (24)
  2. Sorting and Searching (35)
  3. Dynamic Programming (23)
  4. Graph Algorithms (36)
  5. Range Queries (25)
  6. Tree Algorithms (16)
  7. Mathematics (37)
  8. String Algorithms (21)
  9. Geometry (16)
  10. Advanced Techniques (25)
  11. Sliding Window Problems (11)
  12. Interactive Problems (6)
  13. Bitwise Operations (11)
  14. Construction Problems (8)
  15. Advanced Graph Problems (28)
  16. Counting Problems (18)
  17. Additional Problems I (30)
  18. Additional Problems II (30)

### 3.3 Selector Stability Assessment

| Data Point | Selector | Stability | Notes |
| :--- | :--- | :--- | :--- |
| Category heading | `.content > h2` preceding `ul.task-list` | **High** | Direct structural pairing |
| Task list items | `ul.task-list > li.task` | **High** | Cleanly separates tasks from `li.text` / `li.link` |
| Problem URL & ID | `li.task > a[href^="/problemset/task/"]` | **High** | Regex `/problemset/task/(\d+)` extracts numeric ID |
| Problem title | `li.task > a` `.textContent` | **High** | Plain text |
| Global accepted / attempted | `li.task > span.detail` | **Medium-High** | Format `"{accepted} / {attempted}"` |
| Personal status icon | `li.task > span.task-score` | **Medium** | Empty class `"task-score icon "` when logged out; exact authenticated classes (`full`, `zero`, etc.) **Unverified** |

---

## 4. Individual Problem Page (`/problemset/task/{id}`) Analysis

### 4.1 HTML Structure (Sanitized Example)

```html
<body class="with-sidebar norm-width">
  <div class="header">
    <div>
      <a href="/" class="logo">...</a>
      <div class="controls">
        <a class="account" href="/login">Login</a>
        <span>&mdash;</span>
        <a href="/darkmode" ...>Dark mode</a>
      </div>
    </div>
  </div>
  <div class="skeleton">
    <div class="navigation">
      <div class="title-block">
        <h3><a href="/problemset/list/">CSES Problem Set</a></h3>
        <h1>Weird Algorithm</h1>
        <ul class="nav">
          <li><a href="/problemset/task/1068/" class="current">Task</a></li>
          <li><a href="/problemset/stats/1068/">Statistics</a></li>
        </ul>
      </div>
    </div>
    <div class="content-wrapper">
      <div class="content">
        <ul class="task-constraints">
          <li><b>Time limit:</b> 1.00 s</li>
          <li><b>Memory limit:</b> 512 MB</li>
        </ul>
        <div class="md">
          <p>... <span class="math math-inline">n</span> ...
             <span class="math math-display">3 \rightarrow 10 ...</span></p>
          <h1 id="input">Input</h1>
          <p>...</p>
          <h1 id="output">Output</h1>
          <p>...</p>
          <h1 id="constraints">Constraints</h1>
          <ul><li><span class="math math-inline">1 \le n \le 10^6</span></li></ul>
          <h1 id="example">Example</h1>
          <p>Input:</p>
          <pre>3
</pre>
          <p>Output:</p>
          <pre>3 10 5 16 8 4 2 1
</pre>
        </div>
      </div>
      <div class="nav sidebar">
        <h4>Introductory Problems</h4>
        <a class="current" href="/problemset/task/1068">Weird Algorithm<span class="task-score icon "></span></a>
        ...
        <hr />
        <h4>Your submissions</h4>
      </div>
    </div>
  </div>
</body>
```

### 4.2 Key Observations
- **Math Rendering:** LaTeX is embedded in `<span class="math math-inline">` and `<span class="math math-display">`, rendered on `DOMContentLoaded` by KaTeX. If the extension moves `.content` or `.md` nodes in the DOM (rather than cloning innerHTML before KaTeX runs, or re-rendering), **moving existing DOM nodes preserves KaTeX-rendered output** without breaking math.
- **Sample Input/Output:** Represented as `<pre>` elements inside `.md` under `<h1 id="example">`. Note that `<p>Input:</p><pre>...</pre><p>Output:</p><pre>...</pre>` is consistent across all 4 inspected tasks (`1068`, `1640`, `1633`, `1192`).
- **Constraints:** `ul.task-constraints > li` holds Time limit and Memory limit.
- **Auth State Detection:** In `.header .controls`, unauthenticated pages show `<a class="account" href="/login">Login</a>`. Authenticated pages show the logged-in username/account link (exact DOM structure of logged-in `.account` link is **Unverified**).

---

## 5. Authentication & User Data Investigation

### 5.1 Verified Public Findings
1. **Login Page (`/login`):** Standard HTML `<form method="post">` with `csrf_token`, `nick`, `pass`. No OAuth or public REST API.
2. **Public User Profile (`/user/{id}`):**
   - Exposes: Username (`<h1>User pllk</h1>`), total submission count, first submission timestamp, last submission timestamp, and language breakdown table.
   - **Does NOT expose:** Solved problem list, attempted problem list, individual submission IDs, individual submission timestamps, or verdicts.
3. **Gated Pages:**
   - `/problemset/stats/` and `/problemset/stats/{id}/` explicitly return `"Please login to see the statistics"` when unauthenticated.
   - `/problemset/submit/{id}/` returns HTTP `404` when unauthenticated.
   - Problem sidebar `<h4>Your submissions</h4>` is empty when unauthenticated.

### 5.2 Unverified Authenticated Questions (Requires Logged-In Session)

The following items **cannot be verified** without a legitimate authenticated CSES session and must be verified in Phase 1 Milestone 0 before building authenticated parsers:

| Question | Status | Confidence / Notes |
| :--- | :--- | :--- |
| Solved / attempted problem indicators on `/problemset/` | **Unverified** | `<span class="task-score icon ">` exists in DOM; exact classes (e.g., `full`, `zero`) for solved vs attempted vs unsolved need logged-in inspection. |
| Solved-problem list & topic counts | **Partially Feasible / Unverified** | Likely derivable from `/problemset/` DOM when logged in via `.task-score` classes. |
| Accepted / rejected submission history & timestamps | **Unverified** | Sidebar `<h4>Your submissions</h4>` on task pages and `/problemset/stats/` or `/user/{id}` (when viewing own profile) need logged-in inspection to check if full history, pagination, or only per-task recent submissions are exposed. |
| Language statistics | **Verified (Public Aggregate)** | Available on `/user/{id}` as aggregate counts and shares, **not** per-problem or timestamped. |
| Activity heatmap / streaks | **Unverified (High Risk)** | Public `/user/{id}` only has `First submission` and `Last submission` dates. Unless an authenticated `/user/{id}` or `/submissions/` page exposes paginated timestamped submission history, historical heatmaps can only track **extension-observed submissions** going forward. |

---

## 6. Submission Workflow Investigation

### 6.1 Verified Observations
- Unauthenticated `GET /problemset/submit/1068/` returns `404 Not Found`.
- Therefore, the exact HTML `<form>` structure on `/problemset/submit/{id}/` and the result page `/problemset/result/{submission_id}/` are **Unverified** in this environment.

### 6.2 Submission Integration Analysis & Verification Checklist

Because CSES is a traditional PHP MPA with CSRF tokens (`/login` uses `input[name="csrf_token"]`):
1. **Native Form Submission:** When logged in, CSES provides a `<form>` on `/problemset/submit/{id}/` (linked from the `Submit` tab in `.title-block ul.nav`).
2. **Expected Form Mechanics (To Verify):**
   - Does the form accept a `<input type="file">` only, or also a `<textarea>`? (Competitor research on *CSES Toolkit* and *CSES Problem Beautifier* notes they add a paste-code box because CSES natively uses file upload `<input type="file">`! Note: In browsers, JavaScript **can** populate `<input type="file">` using the `DataTransfer` API: `const dt = new DataTransfer(); dt.items.add(new File([code], filename)); fileInput.files = dt.files;`).
   - Exact `<select name="lang">` option values (e.g., `C++`, `C++11`, `C++17`, `C++20`, `Python3`, `PyPy3`, `Java`, etc.) and any secondary `option` selector (e.g., C++ standard version dropdown).
   - Presence and name of `csrf_token` hidden input.
   - Post-submit redirect target (expected `/problemset/result/{id}/`) and how judging status updates (meta-refresh, polling XHR, or page reload).
3. **Session Expiration:** If the user's `PHPSESSID` expires, submitting or fetching `/problemset/submit/{id}/` will fail (404 or redirect to `/login`). The extension must detect this and prompt the user to log in via CSES's official `/login` page.

---

## 7. Confidence Summary

- **High Confidence (Verified from Live HTML):** Problem catalog structure (`/problemset/`), 400 problems / 18 categories, task page layout (`/problemset/task/{id}`), KaTeX math markup, sample `<pre>` blocks, native dark mode mechanism (`ui.js`), public `/user/{id}` limitations.
- **Unverified (Requires Authenticated Session in Phase 1 M0):** `.task-score` class names, `/problemset/submit/{id}/` form fields and `DataTransfer` compatibility, `/problemset/result/{id}/` verdict DOM and polling behavior, and whether full timestamped submission history is accessible anywhere when logged in.
