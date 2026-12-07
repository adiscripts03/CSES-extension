import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/extension.css';
import { DEFAULT_PREFERENCES, loadPreferences, savePreferences } from '../shared/preferences';
import { loadAuthState } from '../shared/storage';
import type { AuthState, FeatureToggles, Preferences } from '../shared/types';

function PopupApp() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    username: null,
    checkedAt: 0,
  });

  useEffect(() => {
    loadPreferences().then(setPrefs);
    loadAuthState().then(setAuth);
  }, []);

  const toggleFeature = async (key: keyof FeatureToggles) => {
    const next: Preferences = {
      ...prefs,
      features: { ...prefs.features, [key]: !prefs.features[key] },
    };
    setPrefs(await savePreferences(next));
  };

  const quickToggles: Array<{ key: keyof FeatureToggles; label: string }> = [
    { key: 'leetcodeUi', label: 'LeetCode-Style UI' },
    { key: 'splitScreenWorkspace', label: 'Split-Screen Workspace' },
    { key: 'integratedEditor', label: 'Integrated Editor (CM6)' },
    { key: 'enhancedProblemSet', label: 'Enhanced Problem Set' },
    { key: 'sampleCopyButtons', label: 'Sample Copy Buttons' },
    { key: 'notes', label: 'Personal Notes' },
    { key: 'bookmarks', label: 'Bookmarks' },
  ];

  return (
    <div className="w-[360px] min-w-[360px] p-4 text-xs" style={{ width: 360, minWidth: 360 }}>
      <div className="mb-3 flex items-center justify-between border-b border-[#262b36] pb-3">
        <div>
          <h1 className="text-sm font-semibold text-white">CSES Enhanced</h1>
          <p className="text-[11px] text-[#8b949e]">
            {auth.isAuthenticated
              ? `Signed in as ${auth.username}`
              : 'CSES session not detected'}
          </p>
        </div>
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            auth.isAuthenticated ? 'bg-[#3fb950]' : 'bg-[#8b949e]'
          }`}
        />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => chrome.tabs.create({ url: 'https://cses.fi/problemset/' })}
          className="whitespace-nowrap rounded border border-[#262b36] bg-[#161922] px-3 py-2 text-center font-medium hover:bg-[#21262d]"
        >
          Problem Set
        </button>
        <button
          type="button"
          onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })}
          className="whitespace-nowrap rounded border border-[#262b36] bg-[#161922] px-3 py-2 text-center font-medium text-[#3fb950] hover:bg-[#21262d]"
        >
          Analytics
        </button>
      </div>

      <div className="mb-4 space-y-1.5">
        <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[#8b949e]">
          Quick Toggles
        </div>
        {quickToggles.map(({ key, label }) => (
          <label
            key={key}
            className="flex cursor-pointer items-center justify-between rounded border border-[#262b36] bg-[#161922] px-3 py-2 hover:border-[#30363d]"
          >
            <span>{label}</span>
            <input
              type="checkbox"
              checked={prefs.features[key]}
              onChange={() => toggleFeature(key)}
            />
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={() => chrome.runtime.openOptionsPage()}
        className="w-full rounded bg-[#21262d] py-2 font-medium text-[#e6edf3] hover:bg-[#30363d]"
      >
        All Settings & Backup
      </button>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
);
