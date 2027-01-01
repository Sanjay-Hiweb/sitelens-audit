import { describe, expect, it } from 'vitest';
import { parseScoreThreshold } from '../src/cli-options.js';

describe('fail-under score threshold', () => {
  it('accepts scores from 0 through 100', () => {
    expect(parseScoreThreshold('0')).toBe(0);
    expect(parseScoreThreshold('80.5')).toBe(80.5);
    expect(parseScoreThreshold('100')).toBe(100);
  });

  it('rejects malformed and out-of-range values', () => {
    for (const value of ['abc', '-1', '101', '1e2', '']) {
      expect(() => parseScoreThreshold(value)).toThrow(/fail-under/);
    }
  });

  it('can distinguish a score below the threshold', () => {
    const threshold = parseScoreThreshold('80');
    expect(79 < threshold).toBe(true);
    expect(80 < threshold).toBe(false);
  });
});
