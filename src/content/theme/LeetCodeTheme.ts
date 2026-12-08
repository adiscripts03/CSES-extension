import { PREFERENCES_STORAGE_KEY, sanitizePreferences } from '../../shared/preferences';
import {
  buildCssVarsDeclaration,
  getCsesDarkState,
  resolveTheme,
  type ThemeDefinition,
} from '../../shared/themes';
import type { ThemeId } from '../../shared/types';

const THEME_STYLE_ID = 'cses-enh-leetcode-css';

function buildThemeCss(theme: ThemeDefinition): string {
  const c = theme.colors;
  const pageBg = theme.pageBgCss ?? c.bgPage;
  const bgSize =
    theme.id === 'grid' || theme.id === 'pixel-arcade'
      ? 'background-size: 24px 24px, 24px 24px, auto !important;'
      : '';
  const glass = theme.surfaceBlur ? 'backdrop-filter: blur(12px) !important;' : '';

  return `
  :root {
    ${buildCssVarsDeclaration(theme)}
  }

  html, body {
    background: ${pageBg} !important;
    ${bgSize}
    color: ${c.textPrimary} !important;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
  }

  .header {
    background: ${c.bgSurface} !important;
    ${glass}
    border-bottom: 1px solid ${c.border} !important;
    box-shadow: none !important;
  }
  .header a, .header .controls a {
    color: ${c.textPrimary} !important;
  }
  .header a:hover {
    color: ${c.linkHover} !important;
  }

  .navigation {
    background: transparent !important;
    border-bottom: 1px solid ${c.border} !important;
    padding-bottom: 8px !important;
    margin-bottom: 12px !important;
  }
  .navigation .title-block h1 {
    color: ${c.textHeading} !important;
    font-weight: 600 !important;
    letter-spacing: -0.01em !important;
  }
  .navigation .title-block h3 a {
    color: ${c.textMuted} !important;
    font-size: 13px !important;
  }
  .navigation ul.nav li a {
    color: ${c.textMuted} !important;
    border-radius: 6px !important;
    padding: 5px 12px !important;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .navigation ul.nav li a:hover {
    background: ${c.bgMuted} !important;
    color: ${c.textPrimary} !important;
  }
  .navigation ul.nav li a.current {
    background: ${c.bgMuted} !important;
    color: ${c.success} !important;
    font-weight: 600 !important;
  }

  .content > h2 {
    color: ${c.textHeading} !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    margin-top: 24px !important;
    margin-bottom: 10px !important;
    padding-bottom: 6px !important;
    border-bottom: 1px solid ${c.border} !important;
  }
  ul.task-list {
    background: ${c.bgSurface} !important;
    ${glass}
    border: 1px solid ${c.border} !important;
    border-radius: 8px !important;
    overflow: hidden !important;
    padding: 0 !important;
  }
  ul.task-list li {
    border-bottom: 1px solid ${c.border} !important;
    padding: 10px 14px !important;
    margin: 0 !important;
    background: transparent !important;
    transition: background 0.12s ease;
  }
  ul.task-list li:last-child {
    border-bottom: none !important;
  }
  ul.task-list li:hover {
    background: ${c.bgHover} !important;
  }
  ul.task-list li a {
    color: ${c.textPrimary} !important;
    font-weight: 500 !important;
    text-decoration: none !important;
  }
  ul.task-list li a:hover {
    color: ${c.linkHover} !important;
  }
  ul.task-list li .detail {
    color: ${c.textMuted} !important;
    font-size: 12px !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
  }

  .cses-enh-workspace {
    border: 1px solid ${c.border} !important;
    border-radius: 10px !important;
    background: ${c.bgPage} !important;
  }
  .cses-enh-left-pane {
    background: ${c.bgSurface} !important;
    ${glass}
    color: ${c.textPrimary} !important;
  }
  .cses-enh-splitter {
    background: ${c.border} !important;
  }
  .cses-enh-splitter:hover {
    background: ${c.accent} !important;
  }
  ul.task-constraints {
    display: flex !important;
    flex-wrap: wrap !important;
    gap: 8px !important;
    list-style: none !important;
    padding: 0 !important;
    margin: 0 0 16px 0 !important;
  }
  ul.task-constraints li {
    background: ${c.bgMuted} !important;
    border: 1px solid ${c.borderSubtle} !important;
    border-radius: 9999px !important;
    padding: 3px 10px !important;
    font-size: 12px !important;
    color: ${c.textPrimary} !important;
  }
  .md p, .md li {
    color: ${c.textPrimary} !important;
    line-height: 1.65 !important;
    font-size: 14px !important;
  }
  .md h1, .md h2, .md h3 {
    color: ${c.textHeading} !important;
    font-size: 15px !important;
    font-weight: 600 !important;
    margin-top: 20px !important;
    margin-bottom: 8px !important;
  }
  .md code {
    background: ${c.bgMuted} !important;
    color: ${c.codeText} !important;
    padding: 2px 6px !important;
    border-radius: 4px !important;
    font-size: 13px !important;
  }
  .md pre {
    background: ${c.bgPage} !important;
    border: 1px solid ${c.border} !important;
    border-radius: 8px !important;
    padding: 12px 14px !important;
    color: ${c.textPrimary} !important;
    font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace !important;
    font-size: 13px !important;
    overflow-x: auto !important;
  }

  .cses-enh-copy-btn {
    background: ${c.bgMuted} !important;
    border: 1px solid ${c.borderSubtle} !important;
    color: ${c.textPrimary} !important;
  }
  .cses-enh-nav-pill {
    background: ${c.bgMuted} !important;
    border: 1px solid ${c.borderSubtle} !important;
    color: ${c.textPrimary} !important;
  }
  .cses-enh-id-badge {
    background: ${c.bgMuted} !important;
    color: ${c.textMuted} !important;
  }

  table {
    border-collapse: collapse !important;
    background: ${c.bgSurface} !important;
    border: 1px solid ${c.border} !important;
    border-radius: 8px !important;
    overflow: hidden !important;
  }
  th, td {
    border-color: ${c.border} !important;
    color: ${c.textPrimary} !important;
    padding: 8px 12px !important;
  }
  th {
    background: ${c.bgMuted} !important;
  }
`;
}

export function injectLeetCodeTheme(initialThemeId: ThemeId = 'sync'): () => void {
  let activeThemeId = initialThemeId;

  const apply = () => {
    let style = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = THEME_STYLE_ID;
      document.head.appendChild(style);
    }
    const theme = resolveTheme(activeThemeId, getCsesDarkState());
    style.textContent = buildThemeCss(theme);
  };

  apply();
  document.addEventListener('theme-changed', apply);

  const onStorageChange = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string,
  ) => {
    if (area === 'sync' && changes[PREFERENCES_STORAGE_KEY]) {
      const next = sanitizePreferences(changes[PREFERENCES_STORAGE_KEY].newValue);
      if (next.editor.theme !== activeThemeId) {
        activeThemeId = next.editor.theme;
        apply();
      }
    }
  };
  chrome.storage?.onChanged?.addListener(onStorageChange);

  return () => {
    document.removeEventListener('theme-changed', apply);
    chrome.storage?.onChanged?.removeListener(onStorageChange);
    document.getElementById(THEME_STYLE_ID)?.remove();
  };
}
