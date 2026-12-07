import type { AuthState, CsesProfileStats } from '../shared/types';

export function parseAuthState(doc: Document, now = Date.now()): AuthState {
  const accountLink = doc.querySelector<HTMLAnchorElement>('.header .controls a.account');
  if (!accountLink) {
    return { isAuthenticated: false, username: null, profileUrl: null, checkedAt: now };
  }
  const href = accountLink.getAttribute('href') ?? '';
  if (href === '/login' || href.startsWith('/login?')) {
    return { isAuthenticated: false, username: null, profileUrl: null, checkedAt: now };
  }
  const username = accountLink.textContent?.trim() || null;
  return {
    isAuthenticated: Boolean(username),
    username,
    profileUrl: href.startsWith('/user/') ? href : null,
    checkedAt: now,
  };
}

export function parseProfileStats(doc: Document, username: string, now = Date.now()): CsesProfileStats | null {
  const summaryRows = Array.from(doc.querySelectorAll('table.summary-table tr'));
  if (summaryRows.length === 0) return null;

  let submissionCount = 0;
  let firstSubmission: string | null = null;
  let lastSubmission: string | null = null;

  for (const row of summaryRows) {
    const cells = row.querySelectorAll('td');
    if (cells.length < 2) continue;
    const label = cells[0].textContent?.trim().toLowerCase() ?? '';
    const val = cells[1].textContent?.trim() ?? '';
    if (label.includes('submission count')) submissionCount = Number(val) || 0;
    else if (label.includes('first submission')) firstSubmission = val || null;
    else if (label.includes('last submission')) lastSubmission = val || null;
  }

  const languages: CsesProfileStats['languages'] = [];
  const tables = Array.from(doc.querySelectorAll('table'));
  const langTable = tables.find((t) => !t.classList.contains('summary-table'));
  if (langTable) {
    for (const row of Array.from(langTable.querySelectorAll('tr'))) {
      const cells = row.querySelectorAll('td');
      if (cells.length >= 3) {
        languages.push({
          language: cells[0].textContent?.trim() ?? '',
          count: Number(cells[1].textContent?.trim()) || 0,
          share: cells[2].textContent?.trim() ?? '',
        });
      }
    }
  }

  return {
    username,
    submissionCount,
    firstSubmission,
    lastSubmission,
    languages,
    syncedAt: now,
  };
}
