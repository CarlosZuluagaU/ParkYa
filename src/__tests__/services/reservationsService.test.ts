jest.mock('../../lib/supabase', () => ({
  isSupabaseConfigured: false,
  db: jest.fn(),
}));

jest.mock('../../services/mock/latency', () => ({
  delay: jest.fn(() => Promise.resolve()),
  clone: (v: unknown) => JSON.parse(JSON.stringify(v)),
  makeId: jest.fn((prefix: string) => `${prefix}-test-id`),
}));

import { reservationsService } from '../../services/reservationsService';
import type { Reservation } from '../../types';

const BASE_INPUT = {
  spaceId: 'space-1',
  driverId: 'driver-1',
  vehicleId: 'veh-1',
  startTime: '2026-09-01T10:00:00.000Z',
  endTime: '2026-09-01T12:00:00.000Z', // exactly 2 hours
  pricePerHour: 4500,
  paymentMethod: 'card' as const,
};

describe('reservationsService — mock (demo) mode', () => {
  describe('create', () => {
    it('calculates the correct subtotal for the given hours', async () => {
      const r = await reservationsService.create(BASE_INPUT);
      // 2 h × $4 500 = $9 000
      expect(r.subtotal).toBe(9000);
    });

    it('applies a 9 % platform fee', async () => {
      const r = await reservationsService.create(BASE_INPUT);
      expect(r.fees).toBe(810); // round(9000 * 0.09)
      expect(r.total).toBe(9810);
    });

    it('defaults to 1 hour when endTime is not provided', async () => {
      const r = await reservationsService.create({ ...BASE_INPUT, endTime: undefined });
      expect(r.subtotal).toBe(4500);
    });

    it('sets status to "confirmed" for new reservations', async () => {
      const r = await reservationsService.create(BASE_INPUT);
      expect(r.status).toBe('confirmed');
    });

    it('copies spaceId, driverId and vehicleId from the input', async () => {
      const r = await reservationsService.create(BASE_INPUT);
      expect(r.spaceId).toBe('space-1');
      expect(r.driverId).toBe('driver-1');
      expect(r.vehicleId).toBe('veh-1');
    });

    it('sets an expiresAt in the future', async () => {
      const before = Date.now();
      const r = await reservationsService.create(BASE_INPUT);
      expect(r.expiresAt).toBeDefined();
      expect(new Date(r.expiresAt!).getTime()).toBeGreaterThan(before);
    });

    it('stores the pricePerHour snapshot', async () => {
      const r = await reservationsService.create(BASE_INPUT);
      expect(r.pricePerHourSnapshot).toBe(4500);
    });
  });

  describe('checkIn', () => {
    const confirmedReservation = {
      id: 'res-1',
      status: 'confirmed',
      startTime: '2026-09-01T10:00:00.000Z',
      pricePerHourSnapshot: 4500,
    } as Reservation;

    it('returns active status', async () => {
      const patch = await reservationsService.checkIn(confirmedReservation);
      expect(patch.status).toBe('active');
    });

    it('returns a checkInTime ISO string', async () => {
      const patch = await reservationsService.checkIn(confirmedReservation);
      expect(typeof patch.checkInTime).toBe('string');
      expect(() => new Date(patch.checkInTime!)).not.toThrow();
    });
  });

  describe('checkOut', () => {
    it('returns completed status', async () => {
      const checkInTime = new Date(Date.now() - 30 * 60_000).toISOString();
      const patch = await reservationsService.checkOut({
        id: 'res-1',
        status: 'active',
        checkInTime,
        pricePerHourSnapshot: 6000,
      } as Reservation);
      expect(patch.status).toBe('completed');
    });

    it('computes a positive durationMinutes', async () => {
      const checkInTime = new Date(Date.now() - 60 * 60_000).toISOString();
      const patch = await reservationsService.checkOut({
        id: 'res-1',
        status: 'active',
        checkInTime,
        pricePerHourSnapshot: 6000,
      } as Reservation);
      expect(patch.durationMinutes).toBeGreaterThanOrEqual(1);
    });

    it('total equals subtotal + fees', async () => {
      const checkInTime = new Date(Date.now() - 60 * 60_000).toISOString();
      const patch = await reservationsService.checkOut({
        id: 'res-1',
        status: 'active',
        checkInTime,
        pricePerHourSnapshot: 6000,
      } as Reservation);
      expect(patch.total).toBe((patch.subtotal ?? 0) + (patch.fees ?? 0));
    });
  });

  describe('cancel', () => {
    it('returns cancelled status', async () => {
      const patch = await reservationsService.cancel({ id: 'res-1' } as Reservation);
      expect(patch.status).toBe('cancelled');
    });
  });

  describe('extend', () => {
    it('adds the requested hours to the endTime', async () => {
      const endTime = '2026-09-01T12:00:00.000Z';
      const patch = await reservationsService.extend(
        { id: 'res-1', endTime } as Reservation,
        2,
      );
      const diff =
        new Date(patch.endTime!).getTime() - new Date(endTime).getTime();
      expect(diff).toBe(2 * 3_600_000);
    });

    it('handles 1 hour extension', async () => {
      const endTime = '2026-09-01T12:00:00.000Z';
      const patch = await reservationsService.extend(
        { id: 'res-1', endTime } as Reservation,
        1,
      );
      const diff =
        new Date(patch.endTime!).getTime() - new Date(endTime).getTime();
      expect(diff).toBe(3_600_000);
    });
  });

  describe('confirm', () => {
    it('returns confirmed status', async () => {
      const patch = await reservationsService.confirm({ id: 'res-1' } as Reservation);
      expect(patch.status).toBe('confirmed');
    });
  });
});
