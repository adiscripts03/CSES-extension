import { useMemo, useState } from 'react';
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

  return (
    <div className="mb-4 rounded-lg border border-[#262b36] bg-[#161922] p-4 text-xs text-[#e6edf3]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-sm font-semibold">CSES Enhanced Problem Explorer</span>
          <span className="ml-2 text-[#8b949e]">
            {catalog.problems.length} tasks ·{' '}
            {authState.isAuthenticated ? `${solvedTotal} solved` : 'Login on cses.fi to sync progress'}
          </span>
        </div>
        {!authState.isAuthenticated && (
          <a href="/login" className="rounded bg-[#21262d] px-2.5 py-1 text-[#58a6ff] hover:bg-[#30363d]">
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
              categoryId === 'all'
                ? 'bg-[#238636] text-white'
                : 'bg-[#21262d] text-[#8b949e] hover:text-white'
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
                categoryId === c.id
                  ? 'bg-[#1f6feb] text-white'
                  : 'bg-[#21262d] text-[#8b949e] hover:text-white'
              }`}
            >
              {c.name} <span className="opacity-70">{c.problemIds.length}</span>
            </button>
          ))}
        </div>
      )}

      {preferences.features.problemSearch && (
        <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
          <div className="flex items-center gap-2 rounded border border-[#262b36] bg-[#0f1117] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#8b949e]" />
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
            className="rounded border border-[#262b36] bg-[#0f1117] px-2 py-1.5"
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
            className="rounded border border-[#262b36] bg-[#0f1117] px-2 py-1.5"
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
            className="rounded border border-[#262b36] bg-[#0f1117] px-2 py-1.5"
          >
            <option value="default">Default CSES Order</option>
            <option value="accepted">Most Accepted</option>
            <option value="rate">Highest Acceptance %</option>
          </select>
        </div>
      )}

      {(query || categoryId !== 'all' || statusFilter !== 'all' || sortBy !== 'default') && (
        <div className="max-h-72 space-y-1 overflow-y-auto rounded border border-[#262b36] bg-[#0f1117] p-2">
          {filteredProblems.slice(0, 100).map((p) => {
            const st = progressMap[p.id]?.status ?? 'unknown';
            const isBm = Boolean(bookmarks[p.id]?.bookmarked);
            return (
              <div
                key={p.id}
                className="flex items-center justify-between rounded px-2 py-1.5 hover:bg-[#161922]"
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
                  <a href={p.url} className="font-medium text-[#e6edf3] hover:text-[#58a6ff]">
                    {p.title}
                  </a>
                  <span className="text-[11px] text-[#8b949e]">#{p.id}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#8b949e]">
                    {p.acceptedCount} / {p.attemptCount}
                  </span>
                  {preferences.features.bookmarks && (
                    <button
                      type="button"
                      onClick={() => toggleBookmark(p.id)}
                      className={isBm ? 'text-[#d29922]' : 'text-[#8b949e] hover:text-white'}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={isBm ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filteredProblems.length === 0 && (
            <div className="py-4 text-center text-[#8b949e]">No matching problems.</div>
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
