import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ReportWriteError, writeReportToFile } from '../src/utils/output.js';

describe('writeReportToFile', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitelens-output-'));
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('writes the report content to the given file and returns the resolved path', () => {
    const target = path.join(dir, 'report.json');
    const content = '{"score":85}\n';
    const resolved = writeReportToFile(target, content);
    expect(resolved).toBe(path.resolve(target));
    expect(fs.readFileSync(target, 'utf8')).toBe(content);
  });

  it('writes Markdown and terminal report text unchanged', () => {
    const markdown = path.join(dir, 'report.md');
    const terminal = path.join(dir, 'report.txt');
    writeReportToFile(markdown, '# Report\n');
    writeReportToFile(terminal, 'Score: 85/100\n');
    expect(fs.readFileSync(markdown, 'utf8')).toBe('# Report\n');
    expect(fs.readFileSync(terminal, 'utf8')).toBe('Score: 85/100\n');
  });

  it('rejects an empty path', () => {
    expect(() => writeReportToFile('   ', 'x')).toThrow(ReportWriteError);
    expect(() => writeReportToFile('   ', 'x')).toThrow('Expected a file path');
  });

  it('fails with a clear message when the directory does not exist', () => {
    const target = path.join(dir, 'missing', 'report.json');
    expect(() => writeReportToFile(target, 'x')).toThrow(ReportWriteError);
    expect(() => writeReportToFile(target, 'x')).toThrow('the directory does not exist');
    expect(fs.existsSync(target)).toBe(false);
  });

  it('fails with a clear message when the path is a directory', () => {
    expect(() => writeReportToFile(dir, 'x')).toThrow(ReportWriteError);
    expect(() => writeReportToFile(dir, 'x')).toThrow('the path is a directory');
  });
});
