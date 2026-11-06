import { encodeAccessCode, parseAccessCode } from '../../utils/accessCode';

describe('encodeAccessCode', () => {
  it('prefixes the reservation id with PARKYA:', () => {
    expect(encodeAccessCode('res-abc')).toBe('PARKYA:res-abc');
  });

  it('works with UUIDs and complex ids', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    expect(encodeAccessCode(id)).toBe(`PARKYA:${id}`);
  });
});

describe('parseAccessCode', () => {
  it('extracts the reservation id from a valid code', () => {
    expect(parseAccessCode('PARKYA:res-abc')).toBe('res-abc');
  });

  it('returns null for strings without the PARKYA: prefix', () => {
    expect(parseAccessCode('OTHER:res-abc')).toBeNull();
    expect(parseAccessCode('res-abc')).toBeNull();
    expect(parseAccessCode('')).toBeNull();
    expect(parseAccessCode('parkya:res-abc')).toBeNull(); // case-sensitive
  });

  it('returns null when the id part is empty after trimming', () => {
    expect(parseAccessCode('PARKYA:')).toBeNull();
    expect(parseAccessCode('PARKYA:   ')).toBeNull();
  });

  it('round-trips — encode then parse recovers the original id', () => {
    const id = 'res-123-abc';
    expect(parseAccessCode(encodeAccessCode(id))).toBe(id);
  });
});
