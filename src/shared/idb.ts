import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  CodeDraft,
  CodeTemplate,
  ProblemNote,
  SavedSnippet,
  SubmissionRecord,
} from './types';

const DB_NAME = 'cses_enhanced_db';
const DB_VERSION = 1;
const MAX_DRAFT_BYTES = 512 * 1024;
const MAX_DRAFT_VERSIONS = 5;

interface CsesEnhancedDB extends DBSchema {
  drafts: {
    key: number;
    value: CodeDraft;
  };
  templates: {
    key: string;
    value: CodeTemplate;
  };
  snippets: {
    key: string;
    value: SavedSnippet;
    indexes: { language: string; name: string };
  };
  notes: {
    key: number;
    value: ProblemNote;
  };
  submissions: {
    key: string;
    value: SubmissionRecord;
    indexes: { problemId: number; submittedAt: number };
  };
}

let dbPromise: Promise<IDBPDatabase<CsesEnhancedDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<CsesEnhancedDB>> {
  if (!dbPromise) {
    dbPromise = openDB<CsesEnhancedDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('drafts')) {
          db.createObjectStore('drafts', { keyPath: 'problemId' });
        }
        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'language' });
        }
        if (!db.objectStoreNames.contains('snippets')) {
          const store = db.createObjectStore('snippets', { keyPath: 'id' });
          store.createIndex('language', 'language');
          store.createIndex('name', 'name');
        }
        if (!db.objectStoreNames.contains('notes')) {
          db.createObjectStore('notes', { keyPath: 'problemId' });
        }
        if (!db.objectStoreNames.contains('submissions')) {
          const store = db.createObjectStore('submissions', { keyPath: 'id' });
          store.createIndex('problemId', 'problemId');
          store.createIndex('submittedAt', 'submittedAt');
        }
      },
    });
  }
  return dbPromise;
}

export async function getDraft(problemId: number): Promise<CodeDraft | undefined> {
  const db = await getDb();
  return db.get('drafts', problemId);
}

export async function saveDraft(
  problemId: number,
  language: string,
  code: string,
  createSnapshot = false,
): Promise<CodeDraft> {
  const truncated = code.length > MAX_DRAFT_BYTES ? code.slice(0, MAX_DRAFT_BYTES) : code;
  const db = await getDb();
  const existing = await db.get('drafts', problemId);
  const now = Date.now();
  const versions = existing?.versions ? [...existing.versions] : [];

  if (createSnapshot && existing && existing.code !== truncated) {
    versions.unshift({ code: existing.code, language: existing.language, savedAt: existing.updatedAt });
    if (versions.length > MAX_DRAFT_VERSIONS) {
      versions.length = MAX_DRAFT_VERSIONS;
    }
  }

  const record: CodeDraft = {
    problemId,
    language,
    code: truncated,
    updatedAt: now,
    versions,
  };
  await db.put('drafts', record);
  return record;
}

export async function deleteDraft(problemId: number): Promise<void> {
  const db = await getDb();
  await db.delete('drafts', problemId);
}

export async function getAllDrafts(): Promise<CodeDraft[]> {
  const db = await getDb();
  return db.getAll('drafts');
}

export async function getTemplate(language: string): Promise<CodeTemplate | undefined> {
  const db = await getDb();
  return db.get('templates', language);
}

export async function saveTemplate(language: string, code: string): Promise<CodeTemplate> {
  const db = await getDb();
  const record: CodeTemplate = { language, code, updatedAt: Date.now() };
  await db.put('templates', record);
  return record;
}

export async function deleteTemplate(language: string): Promise<void> {
  const db = await getDb();
  await db.delete('templates', language);
}

export async function getAllTemplates(): Promise<CodeTemplate[]> {
  const db = await getDb();
  return db.getAll('templates');
}

export async function getAllSnippets(): Promise<SavedSnippet[]> {
  const db = await getDb();
  return db.getAll('snippets');
}

export async function saveSnippet(snippet: SavedSnippet): Promise<void> {
  const db = await getDb();
  await db.put('snippets', snippet);
}

export async function deleteSnippet(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('snippets', id);
}

export async function getNote(problemId: number): Promise<ProblemNote | undefined> {
  const db = await getDb();
  return db.get('notes', problemId);
}

export async function saveNote(problemId: number, content: string): Promise<ProblemNote> {
  const db = await getDb();
  const record: ProblemNote = { problemId, content, updatedAt: Date.now() };
  await db.put('notes', record);
  return record;
}

export async function getAllNotes(): Promise<ProblemNote[]> {
  const db = await getDb();
  return db.getAll('notes');
}

export async function saveSubmission(record: SubmissionRecord): Promise<void> {
  const db = await getDb();
  await db.put('submissions', record);
}

export async function getAllSubmissions(): Promise<SubmissionRecord[]> {
  const db = await getDb();
  return db.getAll('submissions');
}

export async function clearAllIdbData(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['drafts', 'templates', 'snippets', 'notes', 'submissions'], 'readwrite');
  await Promise.all([
    tx.objectStore('drafts').clear(),
    tx.objectStore('templates').clear(),
    tx.objectStore('snippets').clear(),
    tx.objectStore('notes').clear(),
    tx.objectStore('submissions').clear(),
    tx.done,
  ]);
}
