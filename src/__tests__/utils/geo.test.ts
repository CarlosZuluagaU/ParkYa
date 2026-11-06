import {
  formatDistance,
  haversineDistanceKm,
  regionForCoordinates,
} from '../../utils/geo';

describe('haversineDistanceKm', () => {
  it('returns 0 for the same point', () => {
    const p = { latitude: 6.2098, longitude: -75.5709 };
    expect(haversineDistanceKm(p, p)).toBeCloseTo(0);
  });

  it('computes ~111 km for 1 degree of longitude at the equator', () => {
    const a = { latitude: 0, longitude: 0 };
    const b = { latitude: 0, longitude: 1 };
    expect(haversineDistanceKm(a, b)).toBeCloseTo(111.2, 0);
  });

  it('is symmetric — a→b equals b→a', () => {
    const a = { latitude: 6.2098, longitude: -75.5709 };
    const b = { latitude: 6.2518, longitude: -75.5636 };
    expect(haversineDistanceKm(a, b)).toBeCloseTo(haversineDistanceKm(b, a), 10);
  });

  it('returns a positive value for different points', () => {
    const a = { latitude: 6.2098, longitude: -75.5709 };
    const b = { latitude: 6.2518, longitude: -75.5636 };
    expect(haversineDistanceKm(a, b)).toBeGreaterThan(0);
  });
});

describe('formatDistance', () => {
  it('shows meters when distance is less than 1 km', () => {
    expect(formatDistance(0.45)).toBe('450 m');
    expect(formatDistance(0.001)).toBe('1 m');
  });

  it('shows km with one decimal when >= 1 km', () => {
    expect(formatDistance(1.5)).toBe('1.5 km');
    expect(formatDistance(2.3)).toBe('2.3 km');
    expect(formatDistance(10)).toBe('10.0 km');
  });

  it('rounds meters correctly at the boundary', () => {
    expect(formatDistance(0.9994)).toBe('999 m');
  });
});

describe('regionForCoordinates', () => {
  it('returns the Medellín default for an empty array', () => {
    const r = regionForCoordinates([]);
    expect(r.latitude).toBeCloseTo(6.2098);
    expect(r.longitude).toBeCloseTo(-75.5709);
    expect(r.latitudeDelta).toBe(0.05);
    expect(r.longitudeDelta).toBe(0.05);
  });

  it('centers the region on a single point', () => {
    const p = { latitude: 10, longitude: 20 };
    const r = regionForCoordinates([p]);
    expect(r.latitude).toBe(10);
    expect(r.longitude).toBe(20);
  });

  it('computes a bounding region for multiple points', () => {
    const points = [
      { latitude: 0, longitude: 0 },
      { latitude: 2, longitude: 2 },
    ];
    const r = regionForCoordinates(points);
    expect(r.latitude).toBe(1);
    expect(r.longitude).toBe(1);
    expect(r.latitudeDelta).toBeGreaterThan(0);
    expect(r.longitudeDelta).toBeGreaterThan(0);
  });

  it('applies padding factor to the deltas', () => {
    const points = [
      { latitude: 0, longitude: 0 },
      { latitude: 1, longitude: 1 },
    ];
    const noPad = regionForCoordinates(points, 1);
    const padded = regionForCoordinates(points, 2);
    expect(padded.latitudeDelta).toBeGreaterThan(noPad.latitudeDelta);
  });
});
