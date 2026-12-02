import { formatCOP, formatCOPNumber } from '../../utils/currency';

describe('formatCOPNumber', () => {
  it('formats thousands with period separator (es-CO locale)', () => {
    expect(formatCOPNumber(4500)).toBe('4.500');
    expect(formatCOPNumber(1000000)).toBe('1.000.000');
  });

  it('formats small numbers without separator', () => {
    expect(formatCOPNumber(500)).toBe('500');
  });

  it('rounds fractional values before formatting', () => {
    expect(formatCOPNumber(4500.9)).toBe('4.501');
    expect(formatCOPNumber(4500.1)).toBe('4.500');
  });
});

describe('formatCOP', () => {
  it('returns a non-empty string', () => {
    expect(typeof formatCOP(4500)).toBe('string');
    expect(formatCOP(4500).length).toBeGreaterThan(0);
  });

  it('contains the number formatted with es-CO thousands separator', () => {
    expect(formatCOP(4500)).toContain('4.500');
    expect(formatCOP(1000000)).toContain('1.000.000');
  });

  it('rounds the value before formatting', () => {
    expect(formatCOP(4500.9)).toContain('4.501');
  });
});
