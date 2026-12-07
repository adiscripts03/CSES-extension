import type {
  Category,
  ParseResult,
  Problem,
  ProblemCatalog,
  ProblemStatus,
  UserProgressRecord,
} from '../shared/types';

export interface ParsedProblemSet {
  catalog: ProblemCatalog;
  progress: UserProgressRecord[];
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function parseTaskStatus(scoreEl: Element | null, isAuthenticated: boolean): ProblemStatus {
  if (!isAuthenticated) return 'unknown';
  if (!scoreEl) return 'unknown';
  // Note: exact authenticated CSES classes ('full', 'zero', etc.) are tentative until Phase 0.5 verification.
  if (scoreEl.classList.contains('full')) return 'solved';
  if (scoreEl.classList.contains('zero')) return 'attempted';
  return 'unsolved';
}

export function parseProblemSet(
  doc: Document,
  isAuthenticated: boolean,
  now = Date.now(),
): ParseResult<ParsedProblemSet> {
  const warnings: string[] = [];
  const content = doc.querySelector('.content');
  if (!content) {
    return { ok: false, data: null, warnings: ['Missing .content container on problemset page'] };
  }

  const categories: Category[] = [];
  const problems: Problem[] = [];
  const progress: UserProgressRecord[] = [];

  const headings = Array.from(content.querySelectorAll('h2'));
  let order = 0;

  for (const h2 of headings) {
    const next = h2.nextElementSibling;
    if (!next || !next.matches('ul.task-list')) continue;

    const taskItems = Array.from(next.querySelectorAll('li.task'));
    if (taskItems.length === 0) continue; // Skip non-task sections like "General"

    const catName = h2.textContent?.trim() || `Category ${order + 1}`;
    const catId = slugify(catName);
    const problemIds: number[] = [];

    for (const li of taskItems) {
      const link = li.querySelector<HTMLAnchorElement>('a[href^="/problemset/task/"]');
      if (!link) {
        warnings.push(`Skipped li.task without task link in ${catName}`);
        continue;
      }
      const href = link.getAttribute('href') ?? '';
      const match = href.match(/\/problemset\/task\/(\d+)/);
      if (!match) {
        warnings.push(`Could not extract task ID from href: ${href}`);
        continue;
      }

      const id = Number(match[1]);
      const title = link.textContent?.trim() || `Problem ${id}`;
      const detailText = li.querySelector('span.detail')?.textContent?.trim() ?? '';
      const detailMatch = detailText.match(/(\d+)\s*\/\s*(\d+)/);
      const acceptedCount = detailMatch ? Number(detailMatch[1]) : 0;
      const attemptCount = detailMatch ? Number(detailMatch[2]) : 0;

      problemIds.push(id);
      problems.push({
        id,
        title,
        url: `/problemset/task/${id}`,
        categoryId: catId,
        acceptedCount,
        attemptCount,
      });

      const scoreEl = li.querySelector('span.task-score');
      progress.push({
        problemId: id,
        status: parseTaskStatus(scoreEl, isAuthenticated),
        source: isAuthenticated ? 'problemset_dom' : 'none',
        updatedAt: now,
      });
    }

    if (problemIds.length > 0) {
      categories.push({
        id: catId,
        name: catName,
        order: order++,
        problemIds,
      });
    }
  }

  if (problems.length === 0) {
    return { ok: false, data: null, warnings: ['Parsed 0 problems from /problemset/ DOM'] };
  }

  return {
    ok: true,
    data: {
      catalog: {
        schemaVersion: 1,
        updatedAt: now,
        categories,
        problems,
      },
      progress,
    },
    warnings,
  };
}
