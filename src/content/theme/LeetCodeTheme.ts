const THEME_STYLE_ID = 'cses-enh-leetcode-css';

const LEETCODE_CSS = `
  html, body {
    background-color: #0f1117 !important;
    color: #e6edf3 !important;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
  }

  .header {
    background: #161922 !important;
    border-bottom: 1px solid #262b36 !important;
    box-shadow: none !important;
  }
  .header a, .header .controls a {
    color: #c9d1d9 !important;
  }
  .header a:hover {
    color: #ffffff !important;
  }

  .navigation {
    background: transparent !important;
    border-bottom: 1px solid #262b36 !important;
    padding-bottom: 8px !important;
    margin-bottom: 12px !important;
  }
  .navigation .title-block h1 {
    color: #f0f6fc !important;
    font-weight: 600 !important;
    letter-spacing: -0.01em !important;
  }
  .navigation .title-block h3 a {
    color: #8b949e !important;
    font-size: 13px !important;
  }
  .navigation ul.nav li a {
    color: #8b949e !important;
    border-radius: 6px !important;
    padding: 5px 12px !important;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .navigation ul.nav li a:hover {
    background: #21262d !important;
    color: #e6edf3 !important;
  }
  .navigation ul.nav li a.current {
    background: #21262d !important;
    color: #3fb950 !important;
    font-weight: 600 !important;
  }

  /* Problemset table-like cards */
  .content > h2 {
    color: #f0f6fc !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    margin-top: 24px !important;
    margin-bottom: 10px !important;
    padding-bottom: 6px !important;
    border-bottom: 1px solid #262b36 !important;
  }
  ul.task-list {
    background: #161922 !important;
    border: 1px solid #262b36 !important;
    border-radius: 8px !important;
    overflow: hidden !important;
    padding: 0 !important;
  }
  ul.task-list li {
    border-bottom: 1px solid #21262d !important;
    padding: 10px 14px !important;
    margin: 0 !important;
    background: transparent !important;
    transition: background 0.12s ease;
  }
  ul.task-list li:last-child {
    border-bottom: none !important;
  }
  ul.task-list li:hover {
    background: #1c212b !important;
  }
  ul.task-list li a {
    color: #e6edf3 !important;
    font-weight: 500 !important;
    text-decoration: none !important;
  }
  ul.task-list li a:hover {
    color: #58a6ff !important;
  }
  ul.task-list li .detail {
    color: #8b949e !important;
    font-size: 12px !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
  }

  /* Task statement Left Pane */
  .cses-enh-workspace {
    border: 1px solid #262b36 !important;
    border-radius: 10px !important;
    background: #0f1117 !important;
  }
  .cses-enh-left-pane {
    background: #161922 !important;
    color: #e6edf3 !important;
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
    background: #21262d !important;
    border: 1px solid #30363d !important;
    border-radius: 9999px !important;
    padding: 3px 10px !important;
    font-size: 12px !important;
    color: #c9d1d9 !important;
  }
  .md p, .md li {
    color: #d0d7de !important;
    line-height: 1.65 !important;
    font-size: 14px !important;
  }
  .md h1, .md h2, .md h3 {
    color: #f0f6fc !important;
    font-size: 15px !important;
    font-weight: 600 !important;
    margin-top: 20px !important;
    margin-bottom: 8px !important;
  }
  .md code {
    background: #21262d !important;
    color: #79c0ff !important;
    padding: 2px 6px !important;
    border-radius: 4px !important;
    font-size: 13px !important;
  }
  .md pre {
    background: #0f1117 !important;
    border: 1px solid #262b36 !important;
    border-radius: 8px !important;
    padding: 12px 14px !important;
    color: #e6edf3 !important;
    font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace !important;
    font-size: 13px !important;
    overflow-x: auto !important;
  }

  /* Tables on /stats and /user */
  table {
    border-collapse: collapse !important;
    background: #161922 !important;
    border: 1px solid #262b36 !important;
    border-radius: 8px !important;
    overflow: hidden !important;
  }
  th, td {
    border-color: #262b36 !important;
    color: #e6edf3 !important;
    padding: 8px 12px !important;
  }
  th {
    background: #21262d !important;
  }
`;

export function injectLeetCodeTheme(): () => void {
  let style = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = THEME_STYLE_ID;
    style.textContent = LEETCODE_CSS;
    document.head.appendChild(style);
  }
  return () => {
    document.getElementById(THEME_STYLE_ID)?.remove();
  };
}
