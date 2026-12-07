const THEME_STYLE_ID = 'cses-enh-leetcode-css';

function isCsesDark(): boolean {
  try {
    const el = document.getElementById('darkmode-enabled');
    return el ? Boolean(JSON.parse(el.textContent || 'false')) : false;
  } catch {
    return false;
  }
}

function buildThemeCss(dark: boolean): string {
  const bgPage = dark ? '#0f1117' : '#f7f8fa';
  const bgSurface = dark ? '#161922' : '#ffffff';
  const bgMuted = dark ? '#21262d' : '#f0f2f5';
  const bgHover = dark ? '#1c212b' : '#eaeef2';
  const border = dark ? '#262b36' : '#d0d7de';
  const borderSubtle = dark ? '#30363d' : '#d8dee4';
  const textPrimary = dark ? '#e6edf3' : '#1f2328';
  const textHeading = dark ? '#f0f6fc' : '#111827';
  const textMuted = dark ? '#8b949e' : '#57606a';
  const codeText = dark ? '#79c0ff' : '#0550ae';
  const linkHover = dark ? '#58a6ff' : '#0969da';
  const navActive = dark ? '#3fb950' : '#1a7f37';

  return `
  html, body {
    background-color: ${bgPage} !important;
    color: ${textPrimary} !important;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
  }

  .header {
    background: ${bgSurface} !important;
    border-bottom: 1px solid ${border} !important;
    box-shadow: none !important;
  }
  .header a, .header .controls a {
    color: ${textPrimary} !important;
  }
  .header a:hover {
    color: ${linkHover} !important;
  }

  .navigation {
    background: transparent !important;
    border-bottom: 1px solid ${border} !important;
    padding-bottom: 8px !important;
    margin-bottom: 12px !important;
  }
  .navigation .title-block h1 {
    color: ${textHeading} !important;
    font-weight: 600 !important;
    letter-spacing: -0.01em !important;
  }
  .navigation .title-block h3 a {
    color: ${textMuted} !important;
    font-size: 13px !important;
  }
  .navigation ul.nav li a {
    color: ${textMuted} !important;
    border-radius: 6px !important;
    padding: 5px 12px !important;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .navigation ul.nav li a:hover {
    background: ${bgMuted} !important;
    color: ${textPrimary} !important;
  }
  .navigation ul.nav li a.current {
    background: ${bgMuted} !important;
    color: ${navActive} !important;
    font-weight: 600 !important;
  }

  .content > h2 {
    color: ${textHeading} !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    margin-top: 24px !important;
    margin-bottom: 10px !important;
    padding-bottom: 6px !important;
    border-bottom: 1px solid ${border} !important;
  }
  ul.task-list {
    background: ${bgSurface} !important;
    border: 1px solid ${border} !important;
    border-radius: 8px !important;
    overflow: hidden !important;
    padding: 0 !important;
  }
  ul.task-list li {
    border-bottom: 1px solid ${border} !important;
    padding: 10px 14px !important;
    margin: 0 !important;
    background: transparent !important;
    transition: background 0.12s ease;
  }
  ul.task-list li:last-child {
    border-bottom: none !important;
  }
  ul.task-list li:hover {
    background: ${bgHover} !important;
  }
  ul.task-list li a {
    color: ${textPrimary} !important;
    font-weight: 500 !important;
    text-decoration: none !important;
  }
  ul.task-list li a:hover {
    color: ${linkHover} !important;
  }
  ul.task-list li .detail {
    color: ${textMuted} !important;
    font-size: 12px !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
  }

  .cses-enh-workspace {
    border: 1px solid ${border} !important;
    border-radius: 10px !important;
    background: ${bgPage} !important;
  }
  .cses-enh-left-pane {
    background: ${bgSurface} !important;
    color: ${textPrimary} !important;
  }
  .cses-enh-splitter {
    background: ${border} !important;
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
    background: ${bgMuted} !important;
    border: 1px solid ${borderSubtle} !important;
    border-radius: 9999px !important;
    padding: 3px 10px !important;
    font-size: 12px !important;
    color: ${textPrimary} !important;
  }
  .md p, .md li {
    color: ${textPrimary} !important;
    line-height: 1.65 !important;
    font-size: 14px !important;
  }
  .md h1, .md h2, .md h3 {
    color: ${textHeading} !important;
    font-size: 15px !important;
    font-weight: 600 !important;
    margin-top: 20px !important;
    margin-bottom: 8px !important;
  }
  .md code {
    background: ${bgMuted} !important;
    color: ${codeText} !important;
    padding: 2px 6px !important;
    border-radius: 4px !important;
    font-size: 13px !important;
  }
  .md pre {
    background: ${bgPage} !important;
    border: 1px solid ${border} !important;
    border-radius: 8px !important;
    padding: 12px 14px !important;
    color: ${textPrimary} !important;
    font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace !important;
    font-size: 13px !important;
    overflow-x: auto !important;
  }

  .cses-enh-copy-btn {
    background: ${bgMuted} !important;
    border: 1px solid ${borderSubtle} !important;
    color: ${textPrimary} !important;
  }
  .cses-enh-nav-pill {
    background: ${bgMuted} !important;
    border: 1px solid ${borderSubtle} !important;
    color: ${textPrimary} !important;
  }
  .cses-enh-id-badge {
    background: ${bgMuted} !important;
    color: ${textMuted} !important;
  }

  table {
    border-collapse: collapse !important;
    background: ${bgSurface} !important;
    border: 1px solid ${border} !important;
    border-radius: 8px !important;
    overflow: hidden !important;
  }
  th, td {
    border-color: ${border} !important;
    color: ${textPrimary} !important;
    padding: 8px 12px !important;
  }
  th {
    background: ${bgMuted} !important;
  }
`;
}

export function injectLeetCodeTheme(): () => void {
  const apply = () => {
    let style = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = THEME_STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = buildThemeCss(isCsesDark());
  };

  apply();
  document.addEventListener('theme-changed', apply);

  return () => {
    document.removeEventListener('theme-changed', apply);
    document.getElementById(THEME_STYLE_ID)?.remove();
  };
}
