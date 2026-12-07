import type { ParseResult } from '../shared/types';

export interface ParsedTaskPage {
  problemId: number;
  title: string;
  categoryName: string | null;
  constraints: string[];
  submitUrl: string | null;
}

export function extractTaskIdFromPath(pathname: string): number | null {
  const match = pathname.match(/^\/problemset\/task\/(\d+)\/?$/);
  return match ? Number(match[1]) : null;
}

export function parseTaskPage(doc: Document, pathname: string): ParseResult<ParsedTaskPage> {
  const problemId = extractTaskIdFromPath(pathname);
  if (problemId === null) {
    return { ok: false, data: null, warnings: [`Invalid task pathname: ${pathname}`] };
  }

  const title = doc.querySelector('.navigation .title-block h1')?.textContent?.trim();
  if (!title) {
    return { ok: false, data: null, warnings: ['Missing task title h1'] };
  }

  const categoryName = doc.querySelector('.nav.sidebar h4')?.textContent?.trim() ?? null;
  const constraints = Array.from(doc.querySelectorAll('ul.task-constraints > li')).map(
    (li) => li.textContent?.trim() ?? '',
  );
  const submitLink = doc.querySelector<HTMLAnchorElement>(
    `.navigation ul.nav a[href*="/problemset/submit/${problemId}"]`,
  );

  return {
    ok: true,
    data: {
      problemId,
      title,
      categoryName,
      constraints: constraints.filter(Boolean),
      submitUrl: submitLink?.getAttribute('href') ?? null,
    },
    warnings: [],
  };
}
