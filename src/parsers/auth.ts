import type { AuthState } from '../shared/types';

export function parseAuthState(doc: Document, now = Date.now()): AuthState {
  const accountLink = doc.querySelector<HTMLAnchorElement>('.header .controls a.account');
  if (!accountLink) {
    return { isAuthenticated: false, username: null, checkedAt: now };
  }
  const href = accountLink.getAttribute('href') ?? '';
  if (href === '/login' || href.startsWith('/login?')) {
    return { isAuthenticated: false, username: null, checkedAt: now };
  }
  const username = accountLink.textContent?.trim() || null;
  return {
    isAuthenticated: Boolean(username),
    username,
    checkedAt: now,
  };
}
