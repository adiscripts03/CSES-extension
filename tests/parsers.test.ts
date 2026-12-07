import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';
import { parseAuthState } from '../src/parsers/auth';
import { parseProblemSet } from '../src/parsers/problemset';
import { extractTaskIdFromPath, parseTaskPage } from '../src/parsers/task';

function loadFixture(name: string): Document {
  const html = readFileSync(resolve(__dirname, 'fixtures', name), 'utf-8');
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('CSES DOM Parsers', () => {
  it('parses all 400 tasks and 18 categories from real problemset.html', () => {
    const doc = loadFixture('problemset.html');
    const auth = parseAuthState(doc);
    expect(auth.isAuthenticated).toBe(false);
    expect(auth.username).toBeNull();

    const result = parseProblemSet(doc, auth.isAuthenticated, 1000);
    expect(result.ok).toBe(true);
    expect(result.data).not.toBeNull();
    expect(result.data!.catalog.categories).toHaveLength(18);
    expect(result.data!.catalog.problems).toHaveLength(400);

    const first = result.data!.catalog.problems[0];
    expect(first.id).toBe(1068);
    expect(first.title).toBe('Weird Algorithm');
    expect(first.acceptedCount).toBeGreaterThan(0);

    // Unauthenticated status must always be 'unknown', never 'unsolved'
    expect(result.data!.progress.every((p) => p.status === 'unknown')).toBe(true);
  });

  it('parses individual task pages (1068 and 1640)', () => {
    const doc1068 = loadFixture('task_1068.html');
    const res1068 = parseTaskPage(doc1068, '/problemset/task/1068');
    expect(res1068.ok).toBe(true);
    expect(res1068.data?.problemId).toBe(1068);
    expect(res1068.data?.title).toBe('Weird Algorithm');
    expect(res1068.data?.categoryName).toBe('Introductory Problems');
    expect(res1068.data?.constraints).toHaveLength(2);

    const doc1640 = loadFixture('task_1640.html');
    const res1640 = parseTaskPage(doc1640, '/problemset/task/1640/');
    expect(res1640.ok).toBe(true);
    expect(res1640.data?.problemId).toBe(1640);
    expect(res1640.data?.title).toBe('Sum of Two Values');
    expect(res1640.data?.categoryName).toBe('Sorting and Searching');
  });

  it('extracts task ID from valid paths only', () => {
    expect(extractTaskIdFromPath('/problemset/task/1068')).toBe(1068);
    expect(extractTaskIdFromPath('/problemset/task/1640/')).toBe(1640);
    expect(extractTaskIdFromPath('/problemset/stats/1068/')).toBeNull();
    expect(extractTaskIdFromPath('/problemset/')).toBeNull();
  });
});
