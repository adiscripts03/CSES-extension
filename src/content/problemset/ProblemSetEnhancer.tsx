import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Bookmark, Search } from 'lucide-react';
import shadowCss from '../../styles/shadow.css?inline';
import { saveBookmark } from '../../shared/storage';
import type {
  AuthState,
  BookmarkRecord,
  Preferences,
  ProblemCatalog,
  ProblemStatus,
  UserProgressRecord,
} from '../../shared/types';

interface ProblemSetBarProps {
  catalog: ProblemCatalog;
  progressMap: Record<number, UserProgressRecord>;
  initialBookmarks: Record<number, BookmarkRecord>;
  authState: AuthState;
  preferences: Preferences;
}

function ProblemSetBar({
  catalog,
  progressMap,
  initialBookmarks,
  authState,
  preferences,
}: ProblemSetBarProps) {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProblemStatus | 'bookmarked'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'accepted' | 'rate'>('default');
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const el = document.getElementById('darkmode-enabled');
      return el ? Boolean(JSON.parse(el.textContent || 'false')) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onTheme = () => {
      try {
        const el = document.getElementById('darkmode-enabled');
        setIsDark(el ? Boolean(JSON.parse(el.textContent || 'false')) : false);
      } catch {
        setIsDark(false);
      }
    };
    document.addEventListener('theme-changed', onTheme);
    return () => document.removeEventListener('theme-changed', onTheme);
  }, []);

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.problems.filter((p) => {
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (q && !p.title.toLowerCase().includes(q) && !String(p.id).includes(q)) return false;

      const status = progressMap[p.id]?.status ?? 'unknown';
      if (statusFilter === 'bookmarked') return Boolean(bookmarks[p.id]?.bookmarked);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      return true;
    });

    if (sortBy === 'accepted') {
      return [...list].sort((a, b) => b.acceptedCount - a.acceptedCount);
    }
    if (sortBy === 'rate') {
      return [...list].sort((a, b) => {
        const ra = a.attemptCount > 0 ? a.acceptedCount / a.attemptCount : 0;
        const rb = b.attemptCount > 0 ? b.acceptedCount / b.attemptCount : 0;
        return rb - ra;
      });
    }
    return list;
  }, [catalog.problems, query, categoryId, statusFilter, sortBy, progressMap, bookmarks]);

  const toggleBookmark = async (problemId: number) => {
    const existing = bookmarks[problemId];
    const nextRecord: BookmarkRecord = {
      problemId,
      bookmarked: !existing?.bookmarked,
      tags: existing?.tags ?? [],
      updatedAt: Date.now(),
    };
    await saveBookmark(nextRecord);
    setBookmarks((prev) => ({ ...prev, [problemId]: nextRecord }));
  };

  const solvedTotal = useMemo(
    () => Object.values(progressMap).filter((p) => p.status === 'solved').length,
    [progressMap],
  );

  const ui = isDark
    ? {
        card: 'border-[#262b36] bg-[#161922] text-[#e6edf3]',
        input: 'border-[#262b36] bg-[#0f1117] text-[#e6edf3]',
        pillIdle: 'bg-[#21262d] text-[#8b949e] hover:text-white',
        rowHover: 'hover:bg-[#161922]',
        link: 'text-[#e6edf3] hover:text-[#58a6ff]',
        muted: 'text-[#8b949e]',
      }
    : {
        card: 'border-[#d0d7de] bg-white text-[#1f2328]',
        input: 'border-[#d0d7de] bg-[#f6f8fa] text-[#1f2328]',
        pillIdle: 'bg-[#eaeef2] text-[#57606a] hover:text-[#1f2328]',
        rowHover: 'hover:bg-[#eaeef2]',
        link: 'text-[#1f2328] hover:text-[#0969da]',
        muted: 'text-[#57606a]',
      };

  return (
    <div className={`mb-4 rounded-lg border p-4 text-xs ${ui.card}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-sm font-semibold">CSES Enhanced Problem Explorer</span>
          <span className={`ml-2 ${ui.muted}`}>
            {catalog.problems.length} tasks ·{' '}
            {authState.isAuthenticated ? `${solvedTotal} solved` : 'Login on cses.fi to sync progress'}
          </span>
        </div>
        {!authState.isAuthenticated && (
          <a href="/login" className={`rounded px-2.5 py-1 text-[#0969da] ${ui.pillIdle}`}>
            Sign in on CSES
          </a>
        )}
      </div>

      {preferences.features.topicProgress && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryId('all')}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              categoryId === 'all' ? 'bg-[#238636] text-white' : ui.pillIdle
            }`}
          >
            All ({catalog.problems.length})
          </button>
          {catalog.categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryId(categoryId === c.id ? 'all' : c.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                categoryId === c.id ? 'bg-[#1f6feb] text-white' : ui.pillIdle
              }`}
            >
              {c.name} <span className="opacity-70">{c.problemIds.length}</span>
            </button>
          ))}
        </div>
      )}

      {preferences.features.problemSearch && (
        <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
          <div className={`flex items-center gap-2 rounded border px-2.5 py-1.5 ${ui.input}`}>
            <Search className={`h-3.5 w-3.5 ${ui.muted}`} />
            <input
              type="text"
              placeholder="Search title or ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent outline-none"
            />
          </div>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={`rounded border px-2 py-1.5 ${ui.input}`}
          >
            <option value="all">All Categories ({catalog.categories.length})</option>
            {catalog.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.problemIds.length})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className={`rounded border px-2 py-1.5 ${ui.input}`}
          >
            <option value="all">All Statuses</option>
            <option value="solved">Solved</option>
            <option value="attempted">Attempted</option>
            <option value="unsolved">Unsolved</option>
            <option value="unknown">Unknown</option>
            {preferences.features.bookmarks && <option value="bookmarked">Bookmarked</option>}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className={`rounded border px-2 py-1.5 ${ui.input}`}
          >
            <option value="default">Default CSES Order</option>
            <option value="accepted">Most Accepted</option>
            <option value="rate">Highest Acceptance %</option>
          </select>
        </div>
      )}

      {(query || categoryId !== 'all' || statusFilter !== 'all' || sortBy !== 'default') && (
        <div className={`max-h-72 space-y-1 overflow-y-auto rounded border p-2 ${ui.input}`}>
          {filteredProblems.slice(0, 100).map((p) => {
            const st = progressMap[p.id]?.status ?? 'unknown';
            const isBm = Boolean(bookmarks[p.id]?.bookmarked);
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between rounded px-2 py-1.5 ${ui.rowHover}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      st === 'solved'
                        ? 'bg-[#3fb950]'
                        : st === 'attempted'
                          ? 'bg-[#d29922]'
                          : st === 'unsolved'
                            ? 'bg-[#8b949e]'
                            : 'bg-[#30363d]'
                    }`}
                    title={`Status: ${st}`}
                  />
                  <a href={p.url} className={`font-medium ${ui.link}`}>
                    {p.title}
                  </a>
                  <span className={`text-[11px] ${ui.muted}`}>#{p.id}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[11px] ${ui.muted}`}>
                    {p.acceptedCount} / {p.attemptCount}
                  </span>
                  {preferences.features.bookmarks && (
                    <button
                      type="button"
                      onClick={() => toggleBookmark(p.id)}
                      className={isBm ? 'text-[#d29922]' : `${ui.muted}`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={isBm ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filteredProblems.length === 0 && (
            <div className={`py-4 text-center ${ui.muted}`}>No matching problems.</div>
          )}
        </div>
      )}
    </div>
  );
}

export function mountProblemSetEnhancer(
  catalog: ProblemCatalog,
  progressMap: Record<number, UserProgressRecord>,
  bookmarks: Record<number, BookmarkRecord>,
  authState: AuthState,
  preferences: Preferences,
): () => void {
  const content = document.querySelector('.content');
  if (!content) return () => {};

  const host = document.createElement('div');
  host.id = 'cses-enh-problemset-host';
  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = shadowCss;
  shadow.appendChild(style);

  const mount = document.createElement('div');
  shadow.appendChild(mount);
  content.insertBefore(host, content.firstChild);

  const root = createRoot(mount);
  root.render(
    <ProblemSetBar
      catalog={catalog}
      progressMap={progressMap}
      initialBookmarks={bookmarks}
      authState={authState}
      preferences={preferences}
    />,
  );

  return () => {
    root.unmount();
    host.remove();
  };
}
