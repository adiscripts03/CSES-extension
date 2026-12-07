# Data Model & Storage Design — CSES Enhanced

## 1. Storage Selection Strategy

| Storage Mechanism | Capacity | Synced? | Assigned Data |
| :--- | :--- | :--- | :--- |
| **`chrome.storage.sync`** | ~100 KB total (8 KB/item) | Yes (Chrome profile) | `Preferences` (feature toggles, theme, editor font size, keymap, shortcuts, UI layout). |
| **`chrome.storage.local`** | ~10 MB (`unlimitedStorage` not needed for V1) | No | `ProblemCatalog` (~400 items, ~60 KB), `UserProgressMap` (~400 items), `SyncMetadata`, `Bookmarks` & `Tags` index. |
| **IndexedDB (`cses_enhanced_db`)** | Origin quota (hundreds of MBs) | No | `CodeDrafts` (including version history), `CodeTemplates` (per language), `SavedSnippets` (named codes), `Notes`, `SubmissionRecords`. |

---

## 2. Entity Schemas (TypeScript Interfaces)

### 2.1 `Preferences` (`chrome.storage.sync`, key: `preferences_v1`)
```ts
export interface Preferences {
  schemaVersion: 1;
  features: {
    enhancedProblemSet: boolean;
    darkModeSync: boolean;
    problemSearch: boolean;
    progressIndicators: boolean;
    topicProgress: boolean;
    splitScreenWorkspace: boolean;
    integratedEditor: boolean;
    sampleCopyButtons: boolean;
    notes: boolean;
    bookmarks: boolean;
    analyticsDashboard: boolean;
    problemNavigation: boolean;
    focusMode: boolean;
  };
  editor: {
    defaultLanguage: string; // Dynamic CSES label fallback
    theme: 'sync' | 'dark' | 'light';
    fontFamily: string;      // e.g. "JetBrains Mono"
    fontSizePx: number;      // 12..24, default 14
    lineHeight: number;      // 1.2..2.0, default 1.5
    tabSize: 2 | 4;          // default 4
    keyMap: 'default' | 'vim';
    lineNumbers: boolean;    // default true
    lineWrapping: boolean;   // default false
    bracketMatching: boolean;// default true
    autoIndent: boolean;     // default true
    minimap: boolean;        // default false
  };
  shortcuts: {
    run: string;             // e.g. "Mod-Enter" (only active if Run enabled)
    submit: string;          // e.g. "Mod-Shift-Enter" (with confirmation)
    saveDraft: string;       // e.g. "Mod-s"
    formatIndent: string;    // e.g. "Mod-Shift-f"
    search: string;          // e.g. "Mod-f"
    toggleFullscreen: string;// e.g. "Mod-Shift-m"
    openSettings: string;    // e.g. "Mod-,"
  };
  workspace: {
    splitRatio: number;      // 0.25..0.75, default 0.45 (left pane)
    showToolbar: boolean;
    showStatusBar: boolean;
  };
}
```

### 2.2 `ProblemCatalog` & `Category` (`chrome.storage.local`, key: `catalog_v1`)
```ts
export interface Category {
  id: string;        // slugified name, e.g. "introductory-problems"
  name: string;      // "Introductory Problems"
  order: number;     // 0..17
  problemIds: number[];
}

export interface Problem {
  id: number;        // e.g. 1068
  title: string;     // "Weird Algorithm"
  url: string;       // "/problemset/task/1068"
  categoryId: string;
  acceptedCount: number;
  attemptCount: number;
}
```

### 2.3 `UserProgress` (`chrome.storage.local`, key: `progress_v1`)
```ts
export type ProblemStatus = 'solved' | 'attempted' | 'unsolved' | 'unknown';

export interface UserProgressRecord {
  problemId: number;
  status: ProblemStatus;
  source: 'problemset_dom' | 'submission_observed' | 'none';
  updatedAt: number; // epoch ms
}
```
*Rule:* `unknown` is assigned whenever the user is logged out or `/problemset/` has not been parsed while authenticated. Never default `unknown` to `unsolved`.

### 2.4 `CodeDraft` (IndexedDB store: `drafts`, keyPath: `problemId`)
```ts
export interface CodeDraft {
  problemId: number;
  language: string;          // CSES language label
  code: string;              // Max 512 KB guard
  updatedAt: number;
  versions: Array<{          // Rolling buffer of last 5 snapshots
    code: string;
    language: string;
    savedAt: number;
  }>;
}
```

### 2.4b `CodeTemplate` (IndexedDB store: `templates`, keyPath: `language`)
```ts
export interface CodeTemplate {
  language: string;          // CSES language label (e.g. "C++20")
  code: string;              // Supports $0 cursor placeholder
  updatedAt: number;
}
```

### 2.4c `SavedSnippet` (IndexedDB store: `snippets`, keyPath: `id`, indexes: `language`, `name`)
```ts
export interface SavedSnippet {
  id: string;                // UUID
  name: string;              // User-defined snippet title
  language: string;          // CSES language label
  code: string;              // Snippet source code
  createdAt: number;
  updatedAt: number;
}
```

### 2.5 `ProblemNote` (IndexedDB store: `notes`, keyPath: `problemId`)
```ts
export interface ProblemNote {
  problemId: number;
  content: string;           // Plain text / Markdown (sanitized on render)
  updatedAt: number;
}
```

### 2.6 `BookmarkRecord` (`chrome.storage.local`, key: `bookmarks_v1`)
```ts
export interface BookmarkRecord {
  problemId: number;
  bookmarked: boolean;
  tags: string[];            // e.g. ["dp", "revisit"]
  updatedAt: number;
}
```

### 2.7 `SubmissionRecord` (IndexedDB store: `submissions`, keyPath: `id`, indexes: `problemId`, `submittedAt`)
```ts
export interface SubmissionRecord {
  id: string;                // CSES submission ID or local UUID if pending
  problemId: number;
  language: string;
  verdict: 'ACCEPTED' | 'WRONG_ANSWER' | 'TIME_LIMIT' | 'RUNTIME_ERROR' | 'COMPILE_ERROR' | 'PENDING' | 'UNKNOWN';
  submittedAt: number;       // epoch ms
  source: 'extension_submit' | 'cses_dom_observed';
}
```

---

## 3. Versioning, Migrations, Export & Recovery

- **Schema Versioning:** Every storage root and IndexedDB database (`VERSION = 1`) carries an explicit `schemaVersion`.
- **Migrations:** On extension startup (`chrome.runtime.onInstalled`) and IDB `onupgradeneeded`, run deterministic, idempotent migration functions (`v1 -> v2`).
- **Validation:** Validate all read objects with lightweight runtime type guards (e.g., `zod` or custom validators); fall back to safe defaults on corruption without wiping valid sibling keys.
- **Export / Import:** Settings page provides a single JSON export (`preferences`, `bookmarks`, `notes`, `drafts`, `submissions`) and validated JSON import with merge/overwrite choice.
- **Quota & Retention:** Cap `CodeDraft.code` at 512 KB and rolling `versions` at 5 entries per problem.
