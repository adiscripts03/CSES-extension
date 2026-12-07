import { describe, expect, it } from 'vitest';
import { computeAnalytics, computeStreaks } from '../src/shared/analytics';
import { DEFAULT_PREFERENCES, sanitizePreferences } from '../src/shared/preferences';
import { resolveTemplateCursor } from '../src/shared/templateUtils';
import type { ProblemCatalog } from '../src/shared/types';

describe('Shared utilities', () => {
  it('sanitizes invalid preferences safely without throwing', () => {
    const prefs = sanitizePreferences({
      editor: { fontSizePx: 999, tabSize: 7, theme: 'invalid' },
      workspace: { splitRatio: 0.01 },
    });
    expect(prefs.editor.fontSizePx).toBe(24);
    expect(prefs.editor.tabSize).toBe(4);
    expect(prefs.editor.theme).toBe(DEFAULT_PREFERENCES.editor.theme);
    expect(prefs.workspace.splitRatio).toBe(0.25);
  });

  it('resolves $0 cursor placeholder in templates', () => {
    const resolved = resolveTemplateCursor('int main() {\n    $0\n}');
    expect(resolved.code).toBe('int main() {\n    \n}');
    expect(resolved.cursorOffset).toBe(17);

    const noMarker = resolveTemplateCursor('print(1)');
    expect(noMarker.code).toBe('print(1)');
    expect(noMarker.cursorOffset).toBe(8);
  });

  it('computes streaks and topic analytics accurately', () => {
    const streaks = computeStreaks(
      {
        '2026-12-05': 1,
        '2026-12-06': 2,
        '2026-12-07': 1,
      },
      '2026-12-08',
    );
    expect(streaks.longest).toBe(3);
    expect(streaks.current).toBe(3);

    const catalog: ProblemCatalog = {
      schemaVersion: 1,
      updatedAt: 1000,
      categories: [
        { id: 'intro', name: 'Introductory', order: 0, problemIds: [1068, 1083] },
      ],
      problems: [
        { id: 1068, title: 'Weird Algorithm', url: '/problemset/task/1068', categoryId: 'intro', acceptedCount: 10, attemptCount: 12 },
        { id: 1083, title: 'Missing Number', url: '/problemset/task/1083', categoryId: 'intro', acceptedCount: 10, attemptCount: 12 },
      ],
    };

    const summary = computeAnalytics(
      catalog,
      {
        1068: { problemId: 1068, status: 'solved', source: 'problemset_dom', updatedAt: 1000 },
      },
      [
        { id: '1', problemId: 1068, language: 'C++20', verdict: 'ACCEPTED', submittedAt: Date.now(), source: 'extension_submit' },
      ],
    );

    expect(summary.solvedCount).toBe(1);
    expect(summary.unknownCount).toBe(1);
    expect(summary.observedSubmissions).toBe(1);
    expect(summary.observedAccepted).toBe(1);
  });
});
