import { hashSeed, spotLabel } from '../../utils/hash';

describe('hashSeed', () => {
  it('is deterministic — same input always gives the same output', () => {
    expect(hashSeed('res-1')).toBe(hashSeed('res-1'));
    expect(hashSeed('hello')).toBe(hashSeed('hello'));
  });

  it('returns a positive integer', () => {
    const h = hashSeed('test');
    expect(h).toBeGreaterThan(0);
    expect(Number.isInteger(h)).toBe(true);
  });

  it('returns different values for different inputs', () => {
    expect(hashSeed('res-1')).not.toBe(hashSeed('res-2'));
  });

  it('returns 1 for empty string (minimum value)', () => {
    expect(hashSeed('')).toBe(1);
  });
});

describe('spotLabel', () => {
  it('returns a string in the A-F letter, two-digit number format', () => {
    expect(spotLabel('res-1')).toMatch(/^[A-F]-\d{2}$/);
    expect(spotLabel('res-99')).toMatch(/^[A-F]-\d{2}$/);
  });

  it('is deterministic — same id always gives the same label', () => {
    expect(spotLabel('res-1')).toBe(spotLabel('res-1'));
    expect(spotLabel('abc-xyz')).toBe(spotLabel('abc-xyz'));
  });

  it('produces different labels for different ids', () => {
    expect(spotLabel('res-1')).not.toBe(spotLabel('res-99'));
  });

  it('uses only letters A through F', () => {
    const letter = spotLabel('res-1')[0];
    expect('ABCDEF').toContain(letter);
  });

  it('respects the totalSlots cap — number is at most totalSlots', () => {
    const label = spotLabel('res-1', 10);
    const number = parseInt(label.split('-')[1], 10);
    expect(number).toBeGreaterThanOrEqual(1);
    expect(number).toBeLessThanOrEqual(10);
  });
});
