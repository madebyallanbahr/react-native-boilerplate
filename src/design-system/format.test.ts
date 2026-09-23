import { describe, expect, it } from '@jest/globals';

import { formatCompact, formatFull } from './format';

describe('formatCompact', () => {
  it('groups thousands with a dot below ten thousand', () => {
    expect(formatCompact(0)).toBe('0');
    expect(formatCompact(120)).toBe('120');
    expect(formatCompact(2840)).toBe('2.840');
    expect(formatCompact(9999)).toBe('9.999');
  });

  it('abbreviates with K and M and one decimal, rounding down', () => {
    expect(formatCompact(12_500)).toBe('12.5K');
    expect(formatCompact(18_000)).toBe('18K');
    expect(formatCompact(19_999)).toBe('19.9K');
    expect(formatCompact(3_400_000)).toBe('3.4M');
  });

  it('keeps the sign', () => {
    expect(formatCompact(-50)).toBe('−50');
  });
});

describe('formatFull', () => {
  it('writes the full number with pt-BR grouping', () => {
    expect(formatFull(18_000)).toBe('18.000');
    expect(formatFull(1_500)).toBe('1.500');
  });
});
