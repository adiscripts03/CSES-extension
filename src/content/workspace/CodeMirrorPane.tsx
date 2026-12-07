import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Compartment, EditorSelection, EditorState, type Extension } from '@codemirror/state';
import { EditorView, keymap, lineNumbers } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentMore, redo, undo } from '@codemirror/commands';
import { bracketMatching, indentOnInput, indentUnit } from '@codemirror/language';
import { openSearchPanel, searchKeymap } from '@codemirror/search';
import { oneDark } from '@codemirror/theme-one-dark';
import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { rust } from '@codemirror/lang-rust';
import type { EditorSettings, ShortcutSettings } from '../../shared/types';

export interface CodeMirrorHandle {
  getValue: () => string;
  setValue: (code: string, cursorOffset?: number) => void;
  insertAtCursor: (snippet: string) => void;
  triggerUndo: () => void;
  triggerRedo: () => void;
  triggerIndent: () => void;
  triggerSearch: () => void;
}

interface CodeMirrorPaneProps {
  initialCode: string;
  initialCursorOffset?: number;
  language: string;
  isDark: boolean;
  editorSettings: EditorSettings;
  shortcuts: ShortcutSettings;
  shadowRoot: ShadowRoot;
  onChange: (code: string) => void;
  onSaveShortcut: () => void;
  onSubmitShortcut: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

function languageExtension(lang: string): Extension {
  const lower = lang.toLowerCase();
  if (lower.includes('c++') || lower === 'c') return cpp();
  if (lower.includes('python') || lower.includes('pypy')) return python();
  if (lower.includes('java')) return java();
  if (lower.includes('rust')) return rust();
  if (lower.includes('node') || lower.includes('js')) return javascript();
  return cpp();
}

export const CodeMirrorPane = forwardRef<CodeMirrorHandle, CodeMirrorPaneProps>(
  function CodeMirrorPane(
    {
      initialCode,
      initialCursorOffset,
      language,
      isDark,
      editorSettings,
      shortcuts,
      shadowRoot,
      onChange,
      onSaveShortcut,
      onSubmitShortcut,
      onToggleFullscreen,
      onOpenSettings,
    },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const langComp = useRef(new Compartment());
    const themeComp = useRef(new Compartment());
    const optsComp = useRef(new Compartment());
    const keysComp = useRef(new Compartment());
    const callbacksRef = useRef({
      onChange,
      onSaveShortcut,
      onSubmitShortcut,
      onToggleFullscreen,
      onOpenSettings,
    });
    callbacksRef.current = {
      onChange,
      onSaveShortcut,
      onSubmitShortcut,
      onToggleFullscreen,
      onOpenSettings,
    };

    function buildOptionsExtension(opts: EditorSettings): Extension {
      const exts: Extension[] = [
        indentUnit.of(' '.repeat(opts.tabSize)),
        EditorView.theme({
          '&': {
            fontSize: `${opts.fontSizePx}px`,
            height: '100%',
          },
          '.cm-content': {
            fontFamily: opts.fontFamily,
            lineHeight: String(opts.lineHeight),
          },
          '.cm-gutters': {
            fontFamily: opts.fontFamily,
          },
        }),
      ];
      if (opts.lineNumbers) exts.push(lineNumbers());
      if (opts.lineWrapping) exts.push(EditorView.lineWrapping);
      if (opts.bracketMatching) exts.push(bracketMatching());
      if (opts.autoIndent) exts.push(indentOnInput());
      return exts;
    }

    function buildKeymapExtension(sc: ShortcutSettings): Extension {
      return keymap.of([
        {
          key: sc.saveDraft || 'Mod-s',
          run: () => {
            callbacksRef.current.onSaveShortcut();
            return true;
          },
        },
        {
          key: sc.submit || 'Mod-Shift-Enter',
          run: () => {
            callbacksRef.current.onSubmitShortcut();
            return true;
          },
        },
        {
          key: sc.formatIndent || 'Mod-Shift-f',
          run: (view) => indentMore(view),
        },
        {
          key: sc.toggleFullscreen || 'Mod-Shift-m',
          run: () => {
            callbacksRef.current.onToggleFullscreen();
            return true;
          },
        },
        {
          key: sc.openSettings || 'Mod-,',
          run: () => {
            callbacksRef.current.onOpenSettings();
            return true;
          },
        },
        ...searchKeymap,
        ...historyKeymap,
        ...defaultKeymap,
      ]);
    }

    useEffect(() => {
      if (!hostRef.current) return;

      const offset =
        typeof initialCursorOffset === 'number'
          ? Math.max(0, Math.min(initialCode.length, initialCursorOffset))
          : initialCode.length;

      const state = EditorState.create({
        doc: initialCode,
        selection: EditorSelection.cursor(offset),
        extensions: [
          history(),
          langComp.current.of(languageExtension(language)),
          themeComp.current.of(isDark ? oneDark : []),
          optsComp.current.of(buildOptionsExtension(editorSettings)),
          keysComp.current.of(buildKeymapExtension(shortcuts)),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              callbacksRef.current.onChange(update.state.doc.toString());
            }
          }),
        ],
      });

      const view = new EditorView({
        state,
        parent: hostRef.current,
        root: shadowRoot,
      });
      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // Mount once; updates are dispatched through Compartments
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: langComp.current.reconfigure(languageExtension(language)),
      });
    }, [language]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: themeComp.current.reconfigure(isDark ? oneDark : []),
      });
    }, [isDark]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: optsComp.current.reconfigure(buildOptionsExtension(editorSettings)),
      });
    }, [editorSettings]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: keysComp.current.reconfigure(buildKeymapExtension(shortcuts)),
      });
    }, [shortcuts]);

    useImperativeHandle(ref, () => ({
      getValue: () => viewRef.current?.state.doc.toString() ?? '',
      setValue: (code: string, cursorOffset?: number) => {
        const view = viewRef.current;
        if (!view) return;
        const pos =
          typeof cursorOffset === 'number'
            ? Math.max(0, Math.min(code.length, cursorOffset))
            : code.length;
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: code },
          selection: EditorSelection.cursor(pos),
        });
      },
      insertAtCursor: (snippet: string) => {
        const view = viewRef.current;
        if (!view) return;
        const { from, to } = view.state.selection.main;
        view.dispatch({
          changes: { from, to, insert: snippet },
          selection: EditorSelection.cursor(from + snippet.length),
        });
      },
      triggerUndo: () => {
        if (viewRef.current) undo(viewRef.current);
      },
      triggerRedo: () => {
        if (viewRef.current) redo(viewRef.current);
      },
      triggerIndent: () => {
        if (viewRef.current) indentMore(viewRef.current);
      },
      triggerSearch: () => {
        if (viewRef.current) openSearchPanel(viewRef.current);
      },
    }));

    return <div ref={hostRef} className="h-full w-full overflow-hidden" />;
  },
);
