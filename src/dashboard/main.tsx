import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/extension.css';
import { computeAnalytics, type AnalyticsSummary } from '../shared/analytics';
import { getAllNotes, getAllSubmissions } from '../shared/idb';
import { loadAuthState, loadBookmarksMap, loadCatalog, loadProfileStats, loadProgressMap } from '../shared/storage';
import type { AuthState, BookmarkRecord, CsesProfileStats, ProblemCatalog, ProblemNote } from '../shared/types';

function DashboardApp() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [catalog, setCatalog] = useState<ProblemCatalog | null>(null);
  const [profileStats, setProfileStats] = useState<CsesProfileStats | null>(null);
  const [bookmarks, setBookmarks] = useState<Record<number, BookmarkRecord>>({});
  const [notes, setNotes] = useState<Record<number, ProblemNote>>({});
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    username: null,
    checkedAt: 0,
  });

  useEffect(() => {
    (async () => {
      const [cat, prog, subs, bms, noteList, authState, pStats] = await Promise.all([
        loadCatalog(),
        loadProgressMap(),
        getAllSubmissions(),
        loadBookmarksMap(),
        getAllNotes(),
        loadAuthState(),
        loadProfileStats(),
      ]);
      setCatalog(cat);
      setBookmarks(bms);
      setAuth(authState);
      setProfileStats(pStats);

      const noteMap: Record<number, ProblemNote> = {};
      for (const n of noteList) noteMap[n.problemId] = n;
      setNotes(noteMap);

      setSummary(computeAnalytics(cat, prog, subs));
    })();
  }, []);

  if (!summary) {
    return <div className="p-8 text-sm text-[#8b949e]">Loading analytics...</div>;
  }

  const bookmarkedList = Object.values(bookmarks).filter((b) => b.bookmarked);
  const problemLookup = new Map((catalog?.problems ?? []).map((p) => [p.id, p]));

  return (
    <div className="mx-auto max-w-5xl p-8 text-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#262b36] pb-4">
        <div>
          <h1 className="text-xl font-semibold text-white">CSES Enhanced — Analytics Dashboard</h1>
          <p className="text-xs text-[#8b949e]">
            Local-first progress & extension-observed submission metrics.
          </p>
        </div>
        {!auth.isAuthenticated && (
          <a
            href="https://cses.fi/login"
            target="_blank"
            rel="noreferrer"
            className="rounded bg-[#21262d] px-3 py-1.5 text-xs text-[#58a6ff] hover:bg-[#30363d]"
          >
            Sign in on cses.fi to sync solved status
          </a>
        )}
      </div>

      {!catalog && (
        <div className="mb-6 rounded-lg border border-[#d29922]/40 bg-[#d29922]/10 p-4 text-xs text-[#d29922]">
          Visit{' '}
          <a href="https://cses.fi/problemset/" target="_blank" rel="noreferrer" className="underline">
            cses.fi/problemset/
          </a>{' '}
          once to populate the problem catalog and topic progress.
        </div>
      )}

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-[#262b36] bg-[#161922] p-4">
          <div className="text-xs text-[#8b949e]">Solved</div>
          <div className="mt-1 text-2xl font-bold text-[#3fb950]">
            {auth.isAuthenticated ? summary.solvedCount : 'Unknown'}
          </div>
          <div className="text-[11px] text-[#8b949e]">of {summary.totalProblems} tasks</div>
        </div>
        <div className="rounded-lg border border-[#262b36] bg-[#161922] p-4">
          <div className="text-xs text-[#8b949e]">Attempted</div>
          <div className="mt-1 text-2xl font-bold text-[#d29922]">
            {auth.isAuthenticated ? summary.attemptedCount : 'Unknown'}
          </div>
        </div>
        <div className="rounded-lg border border-[#262b36] bg-[#161922] p-4">
          <div className="text-xs text-[#8b949e]">CSES Submissions</div>
          <div className="mt-1 text-2xl font-bold text-white">
            {profileStats ? profileStats.submissionCount : summary.observedSubmissions}
          </div>
          <div className="text-[11px] text-[#8b949e]">
            {profileStats
              ? `${summary.observedSubmissions} observed via extension`
              : `${summary.observedAccepted} accepted (extension-observed)`}
          </div>
        </div>
        <div className="rounded-lg border border-[#262b36] bg-[#161922] p-4">
          <div className="text-xs text-[#8b949e]">Observed Streak</div>
          <div className="mt-1 text-2xl font-bold text-white">{summary.currentStreakDays}d</div>
          <div className="text-[11px] text-[#8b949e]">Longest: {summary.longestStreakDays}d</div>
        </div>
      </div>

      {profileStats && profileStats.languages.length > 0 && (
        <section className="mb-8 rounded-lg border border-[#262b36] bg-[#161922] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
              CSES Language Breakdown ({profileStats.username})
            </h2>
            {profileStats.lastSubmission && (
              <span className="text-[11px] text-[#8b949e]">
                Last submission: {profileStats.lastSubmission}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {profileStats.languages.map((l) => (
              <div
                key={l.language}
                className="rounded border border-[#262b36] bg-[#0f1117] px-3 py-1.5"
              >
                <span className="font-medium text-white">{l.language}</span>{' '}
                <span className="text-[#8b949e]">
                  {l.count} ({l.share})
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-8 rounded-lg border border-[#262b36] bg-[#161922] p-4">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
          Topic-Wise Completion
        </h2>
        <div className="space-y-2.5">
          {summary.topicCompletion.map((t) => {
            const pct = t.total > 0 ? Math.round((t.solved / t.total) * 100) : 0;
            return (
              <div key={t.categoryId}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{t.categoryName}</span>
                  <span className="text-[#8b949e]">
                    {auth.isAuthenticated ? `${t.solved} / ${t.total} (${pct}%)` : `${t.total} tasks`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded bg-[#0f1117]">
                  <div
                    className="h-full bg-[#3fb950]"
                    style={{ width: `${auth.isAuthenticated ? pct : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
          {summary.topicCompletion.length === 0 && (
            <div className="text-xs text-[#8b949e]">No catalog synced yet.</div>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-[#262b36] bg-[#161922] p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
          Bookmarked Problems ({bookmarkedList.length})
        </h2>
        <div className="space-y-2 text-xs">
          {bookmarkedList.map((b) => {
            const prob = problemLookup.get(b.problemId);
            const note = notes[b.problemId];
            return (
              <div
                key={b.problemId}
                className="flex items-start justify-between rounded border border-[#262b36] bg-[#0f1117] p-3"
              >
                <div>
                  <a
                    href={`https://cses.fi/problemset/task/${b.problemId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#58a6ff] hover:underline"
                  >
                    {prob?.title ?? `Problem #${b.problemId}`}
                  </a>
                  {note?.content && (
                    <p className="mt-1 whitespace-pre-wrap text-[#8b949e]">{note.content}</p>
                  )}
                </div>
                <span className="text-[11px] text-[#8b949e]">#{b.problemId}</span>
              </div>
            );
          })}
          {bookmarkedList.length === 0 && (
            <div className="text-[#8b949e]">No bookmarked problems yet.</div>
          )}
        </div>
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DashboardApp />
  </StrictMode>,
);
