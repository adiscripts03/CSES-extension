import { describe, expect, it } from 'vitest';
import {
  extensionForLanguage,
  parseSubmitFormHtml,
  parseVerdictFromResultHtml,
} from '../src/content/submission/SubmissionBridge';

describe('SubmissionBridge parsers', () => {
  it('parses a native file-upload submit form with csrf_token and dynamic languages', () => {
    const html = `
      <form action="/problemset/submit/1068/" method="post" enctype="multipart/form-data">
        <input type="hidden" name="csrf_token" value="tok123" />
        <input type="hidden" name="task" value="1068" />
        <select name="lang">
          <option value="C++">C++</option>
          <option value="Python3">Python3</option>
        </select>
        <select name="option">
          <option value="C++20">C++20</option>
          <option value="C++17">C++17</option>
        </select>
        <input type="file" name="file" />
      </form>
    `;
    const form = parseSubmitFormHtml(html, 1068);
    expect(form).not.toBeNull();
    expect(form?.isFileUpload).toBe(true);
    expect(form?.csrfToken).toBe('tok123');
    expect(form?.hiddenFields).toEqual({ csrf_token: 'tok123', task: '1068' });
    expect(form?.langFieldName).toBe('lang');
    expect(form?.optionFieldName).toBe('option');
    expect(form?.codeFieldName).toBe('file');
    expect(form?.languages).toEqual([
      { value: 'C++', label: 'C++' },
      { value: 'Python3', label: 'Python3' },
    ]);
    expect(form?.optionValues).toEqual([
      { value: 'C++20', label: 'C++20' },
      { value: 'C++17', label: 'C++17' },
    ]);
  });

  it('detects verdicts from result HTML', () => {
    expect(parseVerdictFromResultHtml('<td>ACCEPTED</td>')).toEqual({
      verdict: 'ACCEPTED',
      pending: false,
    });
    expect(parseVerdictFromResultHtml('<span>PENDING</span>')).toEqual({
      verdict: 'PENDING',
      pending: true,
    });
    expect(parseVerdictFromResultHtml('<td>WRONG ANSWER</td>')).toEqual({
      verdict: 'WRONG_ANSWER',
      pending: false,
    });
  });

  it('maps language labels to filenames', () => {
    expect(extensionForLanguage('C++20')).toBe('solution.cpp');
    expect(extensionForLanguage('Python3')).toBe('solution.py');
    expect(extensionForLanguage('Java')).toBe('Main.java');
  });
});
