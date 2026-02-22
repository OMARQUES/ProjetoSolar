import { describe, expect, it } from 'vitest';

import { formatIsoDateToBr, maskDateBr, parseDateBrToIsoDate } from '@shared/date';

describe('date utils', () => {
  it('masks date input as dd/mm/aaaa', () => {
    expect(maskDateBr('01022026')).toBe('01/02/2026');
    expect(maskDateBr('0102')).toBe('01/02');
  });

  it('parses dd/mm/aaaa to iso date', () => {
    expect(parseDateBrToIsoDate('22/02/2026')).toBe('2026-02-22');
    expect(parseDateBrToIsoDate('31/02/2026')).toBeNull();
  });

  it('formats iso date to dd/mm/aaaa', () => {
    expect(formatIsoDateToBr('2026-02-22')).toBe('22/02/2026');
  });
});
