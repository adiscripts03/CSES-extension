import type { CSSProperties } from 'react';
import type { ThemeId } from './types';

export type ThemeCategory = 'default' | 'dev' | 'world';
export type ConcreteThemeId = Exclude<ThemeId, 'sync'>;

export interface ThemeColors {
  bgPage: string;
  bgSurface: string;
  bgMuted: string;
  bgHover: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textHeading: string;
  textMuted: string;
  accent: string;
  accentText: string;
  linkHover: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  codeText: string;
}

export interface SyntaxPalette {
  bg: string;
  gutterBg: string;
  gutterText: string;
  selection: string;
  cursor: string;
  activeLine: string;
  keyword: string;
  string: string;
  number: string;
  comment: string;
  function: string;
  type: string;
  operator: string;
  variable: string;
}

export interface ThemeDefinition {
  id: ConcreteThemeId;
  name: string;
  category: ThemeCategory;
  isDark: boolean;
  description: string;
  pageBgCss?: string;
  surfaceBlur?: boolean;
  colors: ThemeColors;
  syntax: SyntaxPalette;
}

export const THEME_PRESETS: ThemeDefinition[] = [
  {
    id: 'dark',
    name: 'One Dark',
    category: 'default',
    isDark: true,
    description: 'Default CSES Enhanced dark IDE palette',
    colors: {
      bgPage: '#0f1117',
      bgSurface: '#161922',
      bgMuted: '#21262d',
      bgHover: '#1c212b',
      border: '#262b36',
      borderSubtle: '#30363d',
      textPrimary: '#e6edf3',
      textHeading: '#f0f6fc',
      textMuted: '#8b949e',
      accent: '#238636',
      accentText: '#ffffff',
      linkHover: '#58a6ff',
      success: '#3fb950',
      successBg: 'rgba(35, 134, 54, 0.2)',
      warning: '#d29922',
      warningBg: 'rgba(210, 153, 34, 0.14)',
      danger: '#f85149',
      dangerBg: 'rgba(207, 34, 46, 0.15)',
      codeText: '#79c0ff',
    },
    syntax: {
      bg: '#282c34',
      gutterBg: '#282c34',
      gutterText: '#636d83',
      selection: '#3e4451',
      cursor: '#528bff',
      activeLine: '#2c313c',
      keyword: '#c678dd',
      string: '#98c379',
      number: '#d19a66',
      comment: '#5c6370',
      function: '#61afef',
      type: '#e5c07b',
      operator: '#56b6c2',
      variable: '#e06c75',
    },
  },
  {
    id: 'light',
    name: 'GitHub Light',
    category: 'default',
    isDark: false,
    description: 'Clean high-contrast daylight workspace',
    colors: {
      bgPage: '#f7f8fa',
      bgSurface: '#ffffff',
      bgMuted: '#f0f2f5',
      bgHover: '#eaeef2',
      border: '#d0d7de',
      borderSubtle: '#d8dee4',
      textPrimary: '#1f2328',
      textHeading: '#111827',
      textMuted: '#57606a',
      accent: '#1a7f37',
      accentText: '#ffffff',
      linkHover: '#0969da',
      success: '#1a7f37',
      successBg: 'rgba(26, 127, 55, 0.14)',
      warning: '#9a6700',
      warningBg: 'rgba(210, 153, 34, 0.16)',
      danger: '#cf222e',
      dangerBg: 'rgba(207, 34, 46, 0.12)',
      codeText: '#0550ae',
    },
    syntax: {
      bg: '#ffffff',
      gutterBg: '#f6f8fa',
      gutterText: '#8c959f',
      selection: '#ddf4ff',
      cursor: '#0969da',
      activeLine: '#f6f8fa',
      keyword: '#cf222e',
      string: '#0a3069',
      number: '#0550ae',
      comment: '#6e7781',
      function: '#8250df',
      type: '#953800',
      operator: '#0550ae',
      variable: '#1f2328',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    category: 'dev',
    isDark: true,
    description: 'Vampire purple surfaces with vivid neon syntax',
    colors: {
      bgPage: '#1e1f29',
      bgSurface: '#282a36',
      bgMuted: '#343746',
      bgHover: '#3a3d4e',
      border: '#44475a',
      borderSubtle: '#50546b',
      textPrimary: '#f8f8f2',
      textHeading: '#ffffff',
      textMuted: '#a6adc8',
      accent: '#bd93f9',
      accentText: '#1e1f29',
      linkHover: '#8be9fd',
      success: '#50fa7b',
      successBg: 'rgba(80, 250, 123, 0.16)',
      warning: '#f1fa8c',
      warningBg: 'rgba(241, 250, 140, 0.14)',
      danger: '#ff5555',
      dangerBg: 'rgba(255, 85, 85, 0.16)',
      codeText: '#8be9fd',
    },
    syntax: {
      bg: '#282a36',
      gutterBg: '#282a36',
      gutterText: '#6272a4',
      selection: '#44475a',
      cursor: '#f8f8f2',
      activeLine: '#313444',
      keyword: '#ff79c6',
      string: '#f1fa8c',
      number: '#bd93f9',
      comment: '#6272a4',
      function: '#50fa7b',
      type: '#8be9fd',
      operator: '#ff79c6',
      variable: '#f8f8f2',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    category: 'dev',
    isDark: true,
    description: 'Deep indigo night sky with electric blue & lavender',
    colors: {
      bgPage: '#16161e',
      bgSurface: '#1a1b26',
      bgMuted: '#24283b',
      bgHover: '#292e42',
      border: '#2f3549',
      borderSubtle: '#3b4261',
      textPrimary: '#c0caf5',
      textHeading: '#e0e7ff',
      textMuted: '#787c99',
      accent: '#7aa2f7',
      accentText: '#15161e',
      linkHover: '#7dcfff',
      success: '#9ece6a',
      successBg: 'rgba(158, 206, 106, 0.16)',
      warning: '#e0af68',
      warningBg: 'rgba(224, 175, 104, 0.16)',
      danger: '#f7768e',
      dangerBg: 'rgba(247, 118, 142, 0.16)',
      codeText: '#7dcfff',
    },
    syntax: {
      bg: '#1a1b26',
      gutterBg: '#1a1b26',
      gutterText: '#565f89',
      selection: '#283457',
      cursor: '#c0caf5',
      activeLine: '#212333',
      keyword: '#bb9af7',
      string: '#9ece6a',
      number: '#ff9e64',
      comment: '#565f89',
      function: '#7aa2f7',
      type: '#2ac3de',
      operator: '#89ddff',
      variable: '#c0caf5',
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    category: 'dev',
    isDark: true,
    description: 'Warm soothing pastels on rich espresso base',
    colors: {
      bgPage: '#181825',
      bgSurface: '#1e1e2e',
      bgMuted: '#313244',
      bgHover: '#3b3d52',
      border: '#313244',
      borderSubtle: '#45475a',
      textPrimary: '#cdd6f4',
      textHeading: '#f5e0dc',
      textMuted: '#a6adc8',
      accent: '#cba6f7',
      accentText: '#11111b',
      linkHover: '#89b4fa',
      success: '#a6e3a1',
      successBg: 'rgba(166, 227, 161, 0.16)',
      warning: '#f9e2af',
      warningBg: 'rgba(249, 226, 175, 0.16)',
      danger: '#f38ba8',
      dangerBg: 'rgba(243, 139, 168, 0.16)',
      codeText: '#89dceb',
    },
    syntax: {
      bg: '#1e1e2e',
      gutterBg: '#1e1e2e',
      gutterText: '#6c7086',
      selection: '#45475a',
      cursor: '#f5e0dc',
      activeLine: '#262639',
      keyword: '#cba6f7',
      string: '#a6e3a1',
      number: '#fab387',
      comment: '#6c7086',
      function: '#89b4fa',
      type: '#f9e2af',
      operator: '#94e2d5',
      variable: '#cdd6f4',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    category: 'dev',
    isDark: true,
    description: 'Arctic frost blues and calm slate surfaces',
    colors: {
      bgPage: '#242933',
      bgSurface: '#2e3440',
      bgMuted: '#3b4252',
      bgHover: '#434c5e',
      border: '#3b4252',
      borderSubtle: '#4c566a',
      textPrimary: '#eceff4',
      textHeading: '#ffffff',
      textMuted: '#aeb7c7',
      accent: '#88c0d0',
      accentText: '#1e222a',
      linkHover: '#81a1c1',
      success: '#a3be8c',
      successBg: 'rgba(163, 190, 140, 0.18)',
      warning: '#ebcb8b',
      warningBg: 'rgba(235, 203, 139, 0.16)',
      danger: '#bf616a',
      dangerBg: 'rgba(191, 97, 106, 0.2)',
      codeText: '#88c0d0',
    },
    syntax: {
      bg: '#2e3440',
      gutterBg: '#2e3440',
      gutterText: '#616e88',
      selection: '#434c5e',
      cursor: '#d8dee9',
      activeLine: '#353b49',
      keyword: '#81a1c1',
      string: '#a3be8c',
      number: '#b48ead',
      comment: '#616e88',
      function: '#88c0d0',
      type: '#ebcb8b',
      operator: '#81a1c1',
      variable: '#d8dee9',
    },
  },
  {
    id: 'gruvbox-dark',
    name: 'Gruvbox Dark',
    category: 'dev',
    isDark: true,
    description: 'Retro groove earthy tones with warm amber & moss',
    colors: {
      bgPage: '#1d2021',
      bgSurface: '#282828',
      bgMuted: '#3c3836',
      bgHover: '#504945',
      border: '#3c3836',
      borderSubtle: '#504945',
      textPrimary: '#ebdbb2',
      textHeading: '#fbf1c7',
      textMuted: '#a89984',
      accent: '#b8bb26',
      accentText: '#1d2021',
      linkHover: '#83a598',
      success: '#b8bb26',
      successBg: 'rgba(184, 187, 38, 0.18)',
      warning: '#fabd2f',
      warningBg: 'rgba(250, 189, 47, 0.16)',
      danger: '#fb4934',
      dangerBg: 'rgba(251, 73, 52, 0.18)',
      codeText: '#8ec07c',
    },
    syntax: {
      bg: '#282828',
      gutterBg: '#282828',
      gutterText: '#7c6f64',
      selection: '#504945',
      cursor: '#ebdbb2',
      activeLine: '#32302f',
      keyword: '#fb4934',
      string: '#b8bb26',
      number: '#d3869b',
      comment: '#928374',
      function: '#fabd2f',
      type: '#8ec07c',
      operator: '#fe8019',
      variable: '#ebdbb2',
    },
  },
  {
    id: 'sakura-night',
    name: 'Sakura Night',
    category: 'world',
    isDark: true,
    description: 'Twilight plum backdrop with cherry-blossom pink accents',
    pageBgCss:
      'radial-gradient(circle at 12% 18%, rgba(244, 114, 182, 0.14), transparent 38%), radial-gradient(circle at 88% 82%, rgba(192, 132, 252, 0.12), transparent 42%), #17101c',
    surfaceBlur: true,
    colors: {
      bgPage: '#17101c',
      bgSurface: 'rgba(31, 21, 39, 0.9)',
      bgMuted: '#2c1f38',
      bgHover: '#362645',
      border: '#3f2a4f',
      borderSubtle: '#513766',
      textPrimary: '#f7e9f2',
      textHeading: '#fff5fb',
      textMuted: '#b79ec4',
      accent: '#f472b6',
      accentText: '#1d0d19',
      linkHover: '#f9a8d4',
      success: '#6ee7b7',
      successBg: 'rgba(110, 231, 183, 0.16)',
      warning: '#fcd34d',
      warningBg: 'rgba(252, 211, 77, 0.16)',
      danger: '#fb7185',
      dangerBg: 'rgba(251, 113, 133, 0.18)',
      codeText: '#f9a8d4',
    },
    syntax: {
      bg: '#1c1324',
      gutterBg: '#1c1324',
      gutterText: '#7a5c8a',
      selection: '#432954',
      cursor: '#f472b6',
      activeLine: '#251930',
      keyword: '#f472b6',
      string: '#86efac',
      number: '#fda4af',
      comment: '#826794',
      function: '#c084fc',
      type: '#fbcfe8',
      operator: '#f9a8d4',
      variable: '#f7e9f2',
    },
  },
  {
    id: 'vintage-paper',
    name: 'Vintage Paper',
    category: 'world',
    isDark: false,
    description: 'Warm archival parchment with crisp ink contrast',
    pageBgCss:
      'radial-gradient(circle at 80% 10%, rgba(180, 83, 9, 0.05), transparent 40%), #f4ecd8',
    colors: {
      bgPage: '#f4ecd8',
      bgSurface: '#fbf6e9',
      bgMuted: '#eadec2',
      bgHover: '#e2d2b0',
      border: '#d6c6a5',
      borderSubtle: '#c8b48b',
      textPrimary: '#2c241b',
      textHeading: '#1c1610',
      textMuted: '#6b5c4a',
      accent: '#9a3412',
      accentText: '#fffbeb',
      linkHover: '#b45309',
      success: '#15803d',
      successBg: 'rgba(21, 128, 61, 0.14)',
      warning: '#a16207',
      warningBg: 'rgba(161, 98, 7, 0.15)',
      danger: '#b91c1c',
      dangerBg: 'rgba(185, 28, 28, 0.12)',
      codeText: '#7c2d12',
    },
    syntax: {
      bg: '#fbf6e9',
      gutterBg: '#f2e8d0',
      gutterText: '#8c7a62',
      selection: '#e5d4b1',
      cursor: '#9a3412',
      activeLine: '#f3ebd6',
      keyword: '#9a3412',
      string: '#166534',
      number: '#0369a1',
      comment: '#8a7965',
      function: '#6b21a8',
      type: '#b45309',
      operator: '#7c2d12',
      variable: '#2c241b',
    },
  },
  {
    id: 'pixel-arcade',
    name: 'Pixel Arcade',
    category: 'world',
    isDark: true,
    description: 'Retro 8-bit midnight cabinet with neon cyan & lime',
    pageBgCss:
      'linear-gradient(rgba(34, 211, 238, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.03) 1px, transparent 1px), #0c0a1d',
    colors: {
      bgPage: '#0c0a1d',
      bgSurface: '#151230',
      bgMuted: '#221d4a',
      bgHover: '#2b245c',
      border: '#322b6b',
      borderSubtle: '#463d91',
      textPrimary: '#e9e7ff',
      textHeading: '#ffffff',
      textMuted: '#9890d1',
      accent: '#22d3ee',
      accentText: '#090717',
      linkHover: '#67e8f9',
      success: '#4ade80',
      successBg: 'rgba(74, 222, 128, 0.18)',
      warning: '#facc15',
      warningBg: 'rgba(250, 204, 21, 0.18)',
      danger: '#fb7185',
      dangerBg: 'rgba(251, 113, 133, 0.18)',
      codeText: '#67e8f9',
    },
    syntax: {
      bg: '#120f29',
      gutterBg: '#120f29',
      gutterText: '#6b63a8',
      selection: '#31296b',
      cursor: '#22d3ee',
      activeLine: '#1b173b',
      keyword: '#f472b6',
      string: '#4ade80',
      number: '#facc15',
      comment: '#6b63a8',
      function: '#22d3ee',
      type: '#a78bfa',
      operator: '#38bdf8',
      variable: '#e9e7ff',
    },
  },
  {
    id: 'classic-midnight',
    name: 'Classic Midnight',
    category: 'world',
    isDark: true,
    description: 'Ultra-deep OLED navy with crisp sapphire highlights',
    colors: {
      bgPage: '#050811',
      bgSurface: '#0b101d',
      bgMuted: '#131b2e',
      bgHover: '#19243d',
      border: '#1d2945',
      borderSubtle: '#2a3a5e',
      textPrimary: '#e2e8f0',
      textHeading: '#f8fafc',
      textMuted: '#7f8ea3',
      accent: '#3b82f6',
      accentText: '#ffffff',
      linkHover: '#60a5fa',
      success: '#34d399',
      successBg: 'rgba(52, 211, 153, 0.16)',
      warning: '#fbbf24',
      warningBg: 'rgba(251, 191, 36, 0.16)',
      danger: '#f87171',
      dangerBg: 'rgba(248, 113, 113, 0.16)',
      codeText: '#93c5fd',
    },
    syntax: {
      bg: '#080c17',
      gutterBg: '#080c17',
      gutterText: '#4d5d7a',
      selection: '#1e2f52',
      cursor: '#60a5fa',
      activeLine: '#0f1629',
      keyword: '#60a5fa',
      string: '#34d399',
      number: '#fbbf24',
      comment: '#52627d',
      function: '#38bdf8',
      type: '#a78bfa',
      operator: '#93c5fd',
      variable: '#e2e8f0',
    },
  },
  {
    id: 'grid',
    name: 'Grid',
    category: 'world',
    isDark: true,
    description: 'Engineering blueprint grid with sharp cyan telemetry lines',
    pageBgCss:
      'linear-gradient(rgba(56, 189, 248, 0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.055) 1px, transparent 1px), #0a1017',
    colors: {
      bgPage: '#0a1017',
      bgSurface: '#101923',
      bgMuted: '#172433',
      bgHover: '#1d2d40',
      border: '#1e3044',
      borderSubtle: '#2a425c',
      textPrimary: '#dbeafe',
      textHeading: '#f0f9ff',
      textMuted: '#7a95b3',
      accent: '#0ea5e9',
      accentText: '#061018',
      linkHover: '#38bdf8',
      success: '#2dd4bf',
      successBg: 'rgba(45, 212, 191, 0.16)',
      warning: '#fbbf24',
      warningBg: 'rgba(251, 191, 36, 0.16)',
      danger: '#fb7185',
      dangerBg: 'rgba(251, 113, 133, 0.16)',
      codeText: '#7dd3fc',
    },
    syntax: {
      bg: '#0d151f',
      gutterBg: '#0d151f',
      gutterText: '#49637d',
      selection: '#1b3650',
      cursor: '#38bdf8',
      activeLine: '#13202e',
      keyword: '#38bdf8',
      string: '#2dd4bf',
      number: '#fbbf24',
      comment: '#54718f',
      function: '#7dd3fc',
      type: '#c084fc',
      operator: '#38bdf8',
      variable: '#dbeafe',
    },
  },
];

const THEME_MAP = new Map<ConcreteThemeId, ThemeDefinition>(
  THEME_PRESETS.map((t) => [t.id, t]),
);

export const ALL_THEME_IDS: ThemeId[] = ['sync', ...THEME_PRESETS.map((t) => t.id)];

export function isValidThemeId(val: unknown): val is ThemeId {
  return typeof val === 'string' && ALL_THEME_IDS.includes(val as ThemeId);
}

export function getCsesDarkState(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const el = document.getElementById('darkmode-enabled');
    return el ? Boolean(JSON.parse(el.textContent || 'false')) : false;
  } catch {
    return false;
  }
}

export function resolveTheme(themeId: ThemeId, csesDark: boolean): ThemeDefinition {
  if (themeId === 'sync') {
    return THEME_MAP.get(csesDark ? 'dark' : 'light')!;
  }
  return THEME_MAP.get(themeId) ?? THEME_MAP.get('dark')!;
}

export function getThemeCssVarEntries(theme: ThemeDefinition): Array<[string, string]> {
  const c = theme.colors;
  return [
    ['--cses-bg-page', c.bgPage],
    ['--cses-bg-surface', c.bgSurface],
    ['--cses-bg-muted', c.bgMuted],
    ['--cses-bg-hover', c.bgHover],
    ['--cses-border', c.border],
    ['--cses-border-subtle', c.borderSubtle],
    ['--cses-text-primary', c.textPrimary],
    ['--cses-text-heading', c.textHeading],
    ['--cses-text-muted', c.textMuted],
    ['--cses-accent', c.accent],
    ['--cses-accent-text', c.accentText],
    ['--cses-link-hover', c.linkHover],
    ['--cses-success', c.success],
    ['--cses-success-bg', c.successBg],
    ['--cses-warning', c.warning],
    ['--cses-warning-bg', c.warningBg],
    ['--cses-danger', c.danger],
    ['--cses-danger-bg', c.dangerBg],
    ['--cses-code-text', c.codeText],
  ];
}

export function getThemeInlineStyle(theme: ThemeDefinition): CSSProperties {
  const vars: Record<string, string> = {};
  for (const [key, value] of getThemeCssVarEntries(theme)) {
    vars[key] = value;
  }
  vars.colorScheme = theme.isDark ? 'dark' : 'light';
  return vars as CSSProperties;
}

export function buildCssVarsDeclaration(theme: ThemeDefinition): string {
  const decls = getThemeCssVarEntries(theme)
    .map(([k, v]) => `${k}: ${v};`)
    .join('\n  ');
  return `${decls}\n  color-scheme: ${theme.isDark ? 'dark' : 'light'};`;
}

export function applyDocumentThemeVars(theme: ThemeDefinition): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const [k, v] of getThemeCssVarEntries(theme)) {
    root.style.setProperty(k, v);
  }
  root.style.colorScheme = theme.isDark ? 'dark' : 'light';
  if (theme.pageBgCss) {
    document.body.style.background = theme.pageBgCss;
    if (theme.id === 'grid' || theme.id === 'pixel-arcade') {
      document.body.style.backgroundSize = '24px 24px, 24px 24px, auto';
    } else {
      document.body.style.backgroundSize = '';
    }
  } else {
    document.body.style.background = '';
    document.body.style.backgroundColor = theme.colors.bgPage;
  }
}
