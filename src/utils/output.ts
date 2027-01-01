import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export class ReportWriteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReportWriteError';
  }
}

function writeReason(err: unknown): string {
  const code = (err as NodeJS.ErrnoException | undefined)?.code;
  switch (code) {
    case 'ENOENT':
      return 'the directory does not exist';
    case 'EISDIR':
      return 'the path is a directory';
    case 'EACCES':
    case 'EPERM':
      return 'permission denied';
    case 'ENOSPC':
      return 'no space left on device';
    case 'EROFS':
      return 'the file system is read-only';
    default:
      return err instanceof Error ? err.message : String(err);
  }
}

/** Write a rendered report to a file and return the resolved path. */
export function writeReportToFile(filePath: string, content: string): string {
  if (!filePath.trim()) {
    throw new ReportWriteError('Invalid value for --output. Expected a file path.');
  }
  const resolved = resolve(filePath);
  try {
    writeFileSync(resolved, content, 'utf8');
  } catch (err) {
    throw new ReportWriteError(`Cannot write report to "${filePath}": ${writeReason(err)}.`);
  }
  return resolved;
}
