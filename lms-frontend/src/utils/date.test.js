import { afterEach, describe, expect, it, vi } from 'vitest';

describe('formatDate', () => {
  afterEach(() => vi.unstubAllGlobals());

  // Chrome has no Albanian dates and falls back to English without an error.
  it('writes Albanian months without the browser’s help', async () => {
    vi.resetModules();
    vi.stubGlobal('Intl', { ...Intl, DateTimeFormat: function English() { return { format: () => 'December 21, 2026' }; } });
    const { formatDate } = await import('./date.js');
    expect(formatDate('2026-12-21')).toBe('21 dhjetor 2026');
    expect(formatDate('2026-05-01T12:00:00Z')).toBe('1 maj 2026');
  });

  it('uses the fallback for a missing or broken date', async () => {
    const { formatDate } = await import('./date.js');
    expect(formatDate(null)).toBe('Nuk është dhënë');
    expect(formatDate('abc', '—')).toBe('—');
  });

  it('writes a stored month in words', async () => {
    const { formatMonth } = await import('./date.js');
    expect(formatMonth('2026-09')).toBe('shtator 2026');
  });
});
