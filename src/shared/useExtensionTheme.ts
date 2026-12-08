import { useEffect, useState } from 'react';
import { DEFAULT_PREFERENCES, PREFERENCES_STORAGE_KEY, loadPreferences, sanitizePreferences } from './preferences';
import { applyDocumentThemeVars, resolveTheme, type ThemeDefinition } from './themes';
import type { Preferences } from './types';

export function useExtensionTheme(): {
  prefs: Preferences;
  setPrefs: (next: Preferences) => void;
  theme: ThemeDefinition;
} {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const theme = resolveTheme(prefs.editor.theme, true);

  useEffect(() => {
    loadPreferences().then(setPrefs);

    if (typeof chrome === 'undefined' || !chrome.storage?.onChanged) return;
    const onChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area === 'sync' && changes[PREFERENCES_STORAGE_KEY]) {
        setPrefs(sanitizePreferences(changes[PREFERENCES_STORAGE_KEY].newValue));
      }
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  }, []);

  useEffect(() => {
    applyDocumentThemeVars(theme);
  }, [theme]);

  return { prefs, setPrefs, theme };
}
