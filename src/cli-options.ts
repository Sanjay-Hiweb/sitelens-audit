import { AuditError } from './types.js';

/** Parse the score threshold used by the CLI quality gate. */
export function parseScoreThreshold(value: string): number {
  if (!/^\d+(?:\.\d+)?$/.test(value)) {
    throw new AuditError(
      'INVALID_URL',
      `Invalid value "${value}" for --fail-under. Expected a number between 0 and 100.`,
    );
  }
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new AuditError(
      'INVALID_URL',
      `Value ${value} for --fail-under is out of range (0-100).`,
    );
  }
  return score;
}
