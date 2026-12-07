import { useEffect, useState } from 'react';
import { Trash2, Plus, Search, X, RotateCcw } from 'lucide-react';
import {
  deleteSnippet,
  deleteTemplate,
  getAllSnippets,
  getTemplate,
  saveSnippet,
  saveTemplate,
} from '../../shared/idb';
import { BUILTIN_DEFAULT_TEMPLATES } from '../../shared/templateUtils';
import type { Preferences, SavedSnippet } from '../../shared/types';

type SettingsTab =
  | 'appearance'
  | 'editor'
  | 'shortcuts'
  | 'ui'
  | 'snippets'
  | 'templates';

interface EditorSettingsModalProps {
  isOpen: boolean;
  preferences: Preferences;
  availableLanguages: string[];
  currentLanguage: string;
  onClose: () => void;
  onUpdatePreferences: (next: Preferences) => void;
  onInsertSnippet: (code: string) => void;
}

export function EditorSettingsModal({
  isOpen,
  preferences,
  availableLanguages,
  currentLanguage,
  onClose,
  onUpdatePreferences,
  onInsertSnippet,
}: EditorSettingsModalProps) {
  const [tab, setTab] = useState<SettingsTab>('appearance');
  const [snippets, setSnippets] = useState<SavedSnippet[]>([]);
  const [snippetQuery, setSnippetQuery] = useState('');
  const [newSnippetName, setNewSnippetName] = useState('');
  const [newSnippetLang, setNewSnippetLang] = useState(currentLanguage);
  const [newSnippetCode, setNewSnippetCode] = useState('');
  const [editingSnippetId, setEditingSnippetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [templateLang, setTemplateLang] = useState(currentLanguage);
  const [templateText, setTemplateText] = useState('');
  const [templateStatus, setTemplateStatus] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    getAllSnippets().then(setSnippets).catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    getTemplate(templateLang).then((tpl) => {
      setTemplateText(tpl?.code ?? BUILTIN_DEFAULT_TEMPLATES[templateLang] ?? '');
      setTemplateStatus('');
    });
  }, [isOpen, templateLang]);

  if (!isOpen) return null;

  const updateEditor = (patch: Partial<Preferences['editor']>) => {
    onUpdatePreferences({
      ...preferences,
      editor: { ...preferences.editor, ...patch },
    });
  };

  const updateShortcuts = (patch: Partial<Preferences['shortcuts']>) => {
    onUpdatePreferences({
      ...preferences,
      shortcuts: { ...preferences.shortcuts, ...patch },
    });
  };

  const updateWorkspace = (patch: Partial<Preferences['workspace']>) => {
    onUpdatePreferences({
      ...preferences,
      workspace: { ...preferences.workspace, ...patch },
    });
  };

  const handleSaveSnippet = async () => {
    const name = newSnippetName.trim();
    if (!name || !newSnippetCode.trim()) return;
    const now = Date.now();
    const record: SavedSnippet = {
      id: editingSnippetId ?? crypto.randomUUID(),
      name,
      language: newSnippetLang,
      code: newSnippetCode,
      createdAt: now,
      updatedAt: now,
    };
    await saveSnippet(record);
    setSnippets(await getAllSnippets());
    setNewSnippetName('');
    setNewSnippetCode('');
    setEditingSnippetId(null);
  };

  const handleDeleteSnippet = async (id: string) => {
    await deleteSnippet(id);
    setSnippets(await getAllSnippets());
    setConfirmDeleteId(null);
  };

  const handleSaveTemplate = async () => {
    await saveTemplate(templateLang, templateText);
    setTemplateStatus('Saved! Applies to new drafts only.');
  };

  const handleResetTemplate = async () => {
    await deleteTemplate(templateLang);
    setTemplateText(BUILTIN_DEFAULT_TEMPLATES[templateLang] ?? '');
    setTemplateStatus('Reset to built-in default.');
  };

  const filteredSnippets = snippets.filter((s) => {
    const q = snippetQuery.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.language.toLowerCase().includes(q);
  });

  const tabs: Array<{ id: SettingsTab; label: string }> = [
    { id: 'appearance', label: 'Appearance' },
    { id: 'editor', label: 'Editor Settings' },
    { id: 'shortcuts', label: 'Shortcuts' },
    { id: 'ui', label: 'Change Editor UI' },
    { id: 'snippets', label: 'Manage Saved Codes' },
    { id: 'templates', label: 'Default Code Template' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex h-[520px] w-full max-w-[740px] flex-col overflow-hidden rounded-lg border border-[#262b36] bg-[#161922] text-[#e6edf3] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#262b36] px-4 py-3">
          <h2 className="text-sm font-semibold">Editor Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#8b949e] hover:bg-[#262b36] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          <nav className="w-48 shrink-0 border-r border-[#262b36] bg-[#0f1117] p-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`mb-1 w-full rounded px-3 py-2 text-left text-xs font-medium ${
                  tab === t.id
                    ? 'bg-[#21262d] text-[#3fb950]'
                    : 'text-[#8b949e] hover:bg-[#161922] hover:text-[#e6edf3]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="flex-1 overflow-y-auto p-4 text-xs">
            {tab === 'appearance' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[#8b949e]">Theme</label>
                  <select
                    value={preferences.editor.theme}
                    onChange={(e) =>
                      updateEditor({ theme: e.target.value as Preferences['editor']['theme'] })
                    }
                    className="w-full rounded border border-[#262b36] bg-[#0f1117] px-2.5 py-1.5"
                  >
                    <option value="sync">Sync with CSES</option>
                    <option value="dark">Dark (One Dark)</option>
                    <option value="light">Light</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[#8b949e]">Font Size (px)</label>
                    <input
                      type="number"
                      min={12}
                      max={24}
                      value={preferences.editor.fontSizePx}
                      onChange={(e) => updateEditor({ fontSizePx: Number(e.target.value) })}
                      className="w-full rounded border border-[#262b36] bg-[#0f1117] px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[#8b949e]">Tab Size</label>
                    <select
                      value={preferences.editor.tabSize}
                      onChange={(e) => updateEditor({ tabSize: Number(e.target.value) as 2 | 4 })}
                      className="w-full rounded border border-[#262b36] bg-[#0f1117] px-2.5 py-1.5"
                    >
                      <option value={2}>2 spaces</option>
                      <option value={4}>4 spaces</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {tab === 'editor' && (
              <div className="space-y-3">
                {(
                  [
                    ['lineNumbers', 'Show line numbers'],
                    ['lineWrapping', 'Soft line wrapping'],
                    ['bracketMatching', 'Bracket matching'],
                    ['autoIndent', 'Auto indentation'],
                    ['minimap', 'Code minimap (experimental)'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between rounded border border-[#262b36] bg-[#0f1117] px-3 py-2">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={preferences.editor[key]}
                      onChange={(e) => updateEditor({ [key]: e.target.checked })}
                    />
                  </label>
                ))}
              </div>
            )}

            {tab === 'shortcuts' && (
              <div className="space-y-3">
                {(
                  [
                    ['saveDraft', 'Save draft'],
                    ['submit', 'Submit to CSES'],
                    ['formatIndent', 'Indent selection'],
                    ['search', 'Search in editor'],
                    ['toggleFullscreen', 'Toggle full-screen editor'],
                    ['openSettings', 'Open editor settings'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-[#8b949e]">{label}</span>
                    <input
                      type="text"
                      value={preferences.shortcuts[key]}
                      onChange={(e) => updateShortcuts({ [key]: e.target.value })}
                      className="w-40 rounded border border-[#262b36] bg-[#0f1117] px-2 py-1 font-mono text-xs"
                    />
                  </div>
                ))}
                <label className="mt-2 flex items-center justify-between rounded border border-[#262b36] bg-[#0f1117] px-3 py-2">
                  <span>Require confirmation before Submit shortcut</span>
                  <input
                    type="checkbox"
                    checked={preferences.shortcuts.confirmSubmitShortcut}
                    onChange={(e) => updateShortcuts({ confirmSubmitShortcut: e.target.checked })}
                  />
                </label>
              </div>
            )}

            {tab === 'ui' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[#8b949e]">
                    Left Statement Width ({Math.round(preferences.workspace.splitRatio * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={25}
                    max={75}
                    value={Math.round(preferences.workspace.splitRatio * 100)}
                    onChange={(e) => updateWorkspace({ splitRatio: Number(e.target.value) / 100 })}
                    className="w-full"
                  />
                </div>
                <label className="flex items-center justify-between rounded border border-[#262b36] bg-[#0f1117] px-3 py-2">
                  <span>Show editor status bar</span>
                  <input
                    type="checkbox"
                    checked={preferences.workspace.showStatusBar}
                    onChange={(e) => updateWorkspace({ showStatusBar: e.target.checked })}
                  />
                </label>
              </div>
            )}

            {tab === 'snippets' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded border border-[#262b36] bg-[#0f1117] px-2.5 py-1.5">
                  <Search className="h-3.5 w-3.5 text-[#8b949e]" />
                  <input
                    type="text"
                    placeholder="Search saved codes..."
                    value={snippetQuery}
                    onChange={(e) => setSnippetQuery(e.target.value)}
                    className="w-full bg-transparent outline-none"
                  />
                </div>

                <div className="space-y-2 rounded border border-[#262b36] bg-[#0f1117] p-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Snippet name (e.g. Fast SegTree)"
                      value={newSnippetName}
                      onChange={(e) => setNewSnippetName(e.target.value)}
                      className="flex-1 rounded border border-[#262b36] bg-[#161922] px-2 py-1"
                    />
                    <select
                      value={newSnippetLang}
                      onChange={(e) => setNewSnippetLang(e.target.value)}
                      className="rounded border border-[#262b36] bg-[#161922] px-2 py-1"
                    >
                      {availableLanguages.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Paste snippet code..."
                    value={newSnippetCode}
                    onChange={(e) => setNewSnippetCode(e.target.value)}
                    className="w-full rounded border border-[#262b36] bg-[#161922] p-2 font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveSnippet}
                    className="inline-flex items-center gap-1 rounded bg-[#238636] px-2.5 py-1 text-white hover:bg-[#2ea043]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {editingSnippetId ? 'Update Snippet' : 'Save Snippet'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  {filteredSnippets.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded border border-[#262b36] bg-[#0f1117] px-2.5 py-2"
                    >
                      <div>
                        <div className="font-medium text-[#e6edf3]">{s.name}</div>
                        <div className="text-[11px] text-[#8b949e]">{s.language}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onInsertSnippet(s.code);
                            onClose();
                          }}
                          className="rounded bg-[#21262d] px-2 py-1 hover:bg-[#30363d]"
                        >
                          Insert
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSnippetId(s.id);
                            setNewSnippetName(s.name);
                            setNewSnippetLang(s.language);
                            setNewSnippetCode(s.code);
                          }}
                          className="rounded bg-[#21262d] px-2 py-1 hover:bg-[#30363d]"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === s.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteSnippet(s.id)}
                            className="rounded bg-[#da3633] px-2 py-1 text-white"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(s.id)}
                            className="rounded p-1 text-[#f85149] hover:bg-[#21262d]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {filteredSnippets.length === 0 && (
                    <div className="py-4 text-center text-[#8b949e]">No saved snippets yet.</div>
                  )}
                </div>
              </div>
            )}

            {tab === 'templates' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[#8b949e]">
                    Use <code className="rounded bg-[#0f1117] px-1">$0</code> for cursor position.
                    Only inserted for new drafts.
                  </span>
                  <select
                    value={templateLang}
                    onChange={(e) => setTemplateLang(e.target.value)}
                    className="rounded border border-[#262b36] bg-[#0f1117] px-2 py-1"
                  >
                    {availableLanguages.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={12}
                  value={templateText}
                  onChange={(e) => setTemplateText(e.target.value)}
                  className="w-full rounded border border-[#262b36] bg-[#0f1117] p-2.5 font-mono text-[11px]"
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSaveTemplate}
                      className="rounded bg-[#238636] px-3 py-1.5 font-medium text-white hover:bg-[#2ea043]"
                    >
                      Save Template
                    </button>
                    <button
                      type="button"
                      onClick={handleResetTemplate}
                      className="inline-flex items-center gap-1 rounded bg-[#21262d] px-3 py-1.5 hover:bg-[#30363d]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                  {templateStatus && <span className="text-[#3fb950]">{templateStatus}</span>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
