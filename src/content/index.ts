import { parseAuthState } from '../parsers/auth';
import { parseProblemSet } from '../parsers/problemset';
import { extractTaskIdFromPath } from '../parsers/task';
import { loadPreferences } from '../shared/preferences';
import {
  loadBookmarksMap,
  loadCatalog,
  loadProgressMap,
  saveAuthState,
  saveCatalog,
  upsertProgressRecords,
} from '../shared/storage';
import { mountProblemSetEnhancer } from './problemset/ProblemSetEnhancer';
import { injectLeetCodeTheme } from './theme/LeetCodeTheme';
import { injectSampleCopyButtons } from './workspace/SampleCopy';
import { mountSplitWorkspace } from './workspace/WorkspaceMount';

async function injectProblemNavigationBar(taskId: number): Promise<void> {
  const titleBlock = document.querySelector('.navigation .title-block');
  if (!titleBlock || document.getElementById('cses-enh-task-nav')) return;

  const catalog = await loadCatalog();
  if (!catalog) return;

  const idx = catalog.problems.findIndex((p) => p.id === taskId);
  if (idx === -1) return;

  const current = catalog.problems[idx];
  const prev = idx > 0 ? catalog.problems[idx - 1] : null;
  const next = idx < catalog.problems.length - 1 ? catalog.problems[idx + 1] : null;
  const cat = catalog.categories.find((c) => c.id === current.categoryId);
  const accRate =
    current.attemptCount > 0
      ? ((current.acceptedCount / current.attemptCount) * 100).toFixed(1)
      : '—';

  const bar = document.createElement('div');
  bar.id = 'cses-enh-task-nav';
  bar.style.cssText =
    'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;font-size:12px;';

  const meta = document.createElement('div');
  meta.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;';

  const idBadge = document.createElement('span');
  idBadge.textContent = `#${current.id}`;
  idBadge.style.cssText =
    'background:#21262d;color:#8b949e;padding:2px 8px;border-radius:9999px;font-weight:600;';
  meta.appendChild(idBadge);

  if (cat) {
    const catBadge = document.createElement('span');
    catBadge.textContent = cat.name;
    catBadge.style.cssText =
      'background:#1f6feb22;color:#58a6ff;border:1px solid #1f6feb55;padding:2px 10px;border-radius:9999px;';
    meta.appendChild(catBadge);
  }

  const rateBadge = document.createElement('span');
  rateBadge.textContent = `Acceptance: ${accRate}%`;
  rateBadge.style.cssText =
    'background:#23863622;color:#3fb950;border:1px solid #23863655;padding:2px 10px;border-radius:9999px;';
  meta.appendChild(rateBadge);

  const navBtns = document.createElement('div');
  navBtns.style.cssText = 'display:flex;align-items:center;gap:6px;';

  const makeNavLink = (label: string, url: string | null) => {
    const a = document.createElement('a');
    a.textContent = label;
    a.style.cssText =
      'padding:3px 10px;border-radius:6px;border:1px solid #30363d;background:#21262d;color:#e6edf3;text-decoration:none;font-size:12px;';
    if (url) {
      a.href = url;
    } else {
      a.style.opacity = '0.4';
      a.style.pointerEvents = 'none';
    }
    return a;
  };

  navBtns.appendChild(makeNavLink('← Prev', prev ? prev.url : null));
  navBtns.appendChild(makeNavLink('Next →', next ? next.url : null));

  bar.appendChild(meta);
  bar.appendChild(navBtns);
  titleBlock.appendChild(bar);
}

async function init(): Promise<void> {
  if (document.documentElement.dataset.csesEnhancedInit === '1') {
    return;
  }
  document.documentElement.dataset.csesEnhancedInit = '1';

  const prefs = await loadPreferences();
  const auth = parseAuthState(document);
  await saveAuthState(auth);

  if (prefs.features.leetcodeUi) {
    injectLeetCodeTheme();
  }

  const path = window.location.pathname;

  if (path === '/problemset/' || path === '/problemset' || path.startsWith('/problemset/list')) {
    const parsed = parseProblemSet(document, auth.isAuthenticated);
    if (parsed.ok && parsed.data) {
      await saveCatalog(parsed.data.catalog);
      await upsertProgressRecords(parsed.data.progress);

      if (prefs.features.enhancedProblemSet) {
        const [progressMap, bookmarks] = await Promise.all([
          loadProgressMap(),
          loadBookmarksMap(),
        ]);
        mountProblemSetEnhancer(
          parsed.data.catalog,
          progressMap,
          bookmarks,
          auth,
          prefs,
        );
      }
    }
    return;
  }

  const taskId = extractTaskIdFromPath(path);
  if (taskId !== null) {
    if (prefs.features.problemNavigation) {
      injectProblemNavigationBar(taskId).catch(() => {});
    }
    if (prefs.features.sampleCopyButtons) {
      injectSampleCopyButtons();
    }
    if (prefs.features.splitScreenWorkspace && prefs.features.integratedEditor) {
      mountSplitWorkspace(taskId, prefs);
    }
  }
}

init().catch((err) => {
  console.warn('[CSES Enhanced] Initialization error:', err);
});
