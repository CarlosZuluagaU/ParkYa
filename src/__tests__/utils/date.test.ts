import { formatClock, formatDurationFromMinutes } from '../../utils/date';

describe('formatDurationFromMinutes', () => {
  it('shows only minutes when total is less than 1 hour', () => {
    expect(formatDurationFromMinutes(0)).toBe('0 min');
    expect(formatDurationFromMinutes(45)).toBe('45 min');
    expect(formatDurationFromMinutes(59)).toBe('59 min');
  });

  it('shows only hours when there are no remaining minutes', () => {
    expect(formatDurationFromMinutes(60)).toBe('1 h');
    expect(formatDurationFromMinutes(120)).toBe('2 h');
  });

  it('shows hours and minutes when both are non-zero', () => {
    expect(formatDurationFromMinutes(90)).toBe('1 h 30 min');
    expect(formatDurationFromMinutes(158)).toBe('2 h 38 min');
  });
});

describe('formatClock', () => {
  it('formats zero as 00:00:00', () => {
    expect(formatClock(0)).toBe('00:00:00');
  });

  it('pads hours, minutes, and seconds to 2 digits', () => {
    expect(formatClock(3661)).toBe('01:01:01');
  });

  it('handles full hours without minutes or seconds', () => {
    expect(formatClock(7200)).toBe('02:00:00');
  });

  it('clamps negative values to 00:00:00', () => {
    expect(formatClock(-1)).toBe('00:00:00');
    expect(formatClock(-3600)).toBe('00:00:00');
  });

  it('handles double-digit hours', () => {
    expect(formatClock(36000)).toBe('10:00:00');
  });

  it('rounds down fractional seconds', () => {
    expect(formatClock(3661.9)).toBe('01:01:01');
  });
});
