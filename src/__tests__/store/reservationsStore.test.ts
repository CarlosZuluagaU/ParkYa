// Bypass zustand persist middleware so setState() works cleanly in tests
jest.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
  createJSONStorage: jest.fn(() => ({})),
}));

// AsyncStorage mock (kept for safety, persist is bypassed anyway)
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
}));

// Avoids expo-sqlite/localStorage/install side effect inside supabase.ts
jest.mock('../../lib/supabase', () => ({
  isSupabaseConfigured: false,
  db: jest.fn(),
  storeKey: (name: string) => `parkya.${name}`,
  uuid: jest.fn(() => 'mock-uuid'),
}));

// Avoid realtime subscription setup
jest.mock('../../store/sync', () => ({
  startSync: jest.fn(() => Promise.resolve()),
  stopSync: jest.fn(),
  clearUserData: jest.fn(),
}));

// Prevent SpacesStore from loading (not under test here)
jest.mock('../../store/useSpacesStore', () => ({
  useSpacesStore: {
    getState: jest.fn(() => ({ adjustSlots: jest.fn(), removeSpace: jest.fn() })),
    setState: jest.fn(),
  },
}));

// Speed up mock delays in services
jest.mock('../../services/mock/latency', () => ({
  delay: jest.fn(() => Promise.resolve()),
  clone: (v: unknown) => JSON.parse(JSON.stringify(v)),
  makeId: jest.fn(() => 'res-new'),
}));

import { MOCK_RESERVATIONS } from '../../services/mock/reservations.mock';
import { useReservationsStore } from '../../store/useReservationsStore';
import type { Reservation } from '../../types';

const cloneReservations = () =>
  JSON.parse(JSON.stringify(MOCK_RESERVATIONS)) as Reservation[];

beforeEach(() => {
  useReservationsStore.setState({ reservations: cloneReservations() });
});

describe('useReservationsStore', () => {
  describe('initial state', () => {
    it('starts with MOCK_RESERVATIONS in demo mode', () => {
      const { reservations } = useReservationsStore.getState();
      expect(reservations).toHaveLength(MOCK_RESERVATIONS.length);
    });
  });

  describe('upsertReservation', () => {
    it('adds a reservation that does not exist yet', () => {
      const newRes: Reservation = { ...MOCK_RESERVATIONS[0], id: 'res-brand-new' };
      useReservationsStore.getState().upsertReservation(newRes);
      const { reservations } = useReservationsStore.getState();
      expect(reservations.some((r) => r.id === 'res-brand-new')).toBe(true);
      expect(reservations).toHaveLength(MOCK_RESERVATIONS.length + 1);
    });

    it('updates an existing reservation without changing total count', () => {
      useReservationsStore.getState().upsertReservation({
        ...MOCK_RESERVATIONS[0],
        status: 'completed',
      });
      const { reservations } = useReservationsStore.getState();
      expect(reservations).toHaveLength(MOCK_RESERVATIONS.length);
      const updated = reservations.find((r) => r.id === MOCK_RESERVATIONS[0].id);
      expect(updated?.status).toBe('completed');
    });
  });

  describe('getById', () => {
    it('returns the matching reservation', () => {
      const r = useReservationsStore.getState().getById('res-1');
      expect(r?.id).toBe('res-1');
    });

    it('returns undefined for an unknown id', () => {
      expect(useReservationsStore.getState().getById('nonexistent')).toBeUndefined();
    });
  });

  describe('getActiveForDriver', () => {
    it('returns the active reservation for a driver', () => {
      // Self-contained: insert a fresh 'active' reservation for a unique driverId
      const driverId = 'driver-active-test-unique';
      const freshRes: Reservation = {
        ...MOCK_RESERVATIONS[0],
        id: 'res-active-unique',
        driverId,
        status: 'active',
      };
      useReservationsStore.getState().upsertReservation(freshRes);
      const r = useReservationsStore.getState().getActiveForDriver(driverId);
      expect(r?.id).toBe('res-active-unique');
      expect(r?.status).toBe('active');
    });

    it('also matches confirmed reservations', () => {
      useReservationsStore.setState({
        reservations: cloneReservations().map((r) =>
          r.id === 'res-1' ? { ...r, status: 'confirmed' as const } : r,
        ),
      });
      const r = useReservationsStore.getState().getActiveForDriver('driver-1');
      expect(r?.status).toBe('confirmed');
    });

    it('returns undefined when the driver has no open reservations', () => {
      expect(
        useReservationsStore.getState().getActiveForDriver('driver-no-reservation'),
      ).toBeUndefined();
    });
  });

  describe('getHistoryForDriver', () => {
    it('includes completed reservations', () => {
      const history = useReservationsStore.getState().getHistoryForDriver('driver-1');
      expect(history.some((r) => r.id === 'res-2')).toBe(true);
    });

    it('excludes active, confirmed and pending reservations', () => {
      // Self-contained: use a unique driverId and explicitly insert known-status reservations
      const driverId = 'driver-history-filter-unique';
      const activeRes: Reservation = { ...MOCK_RESERVATIONS[0], id: 'h-active', driverId, status: 'active' };
      const confirmedRes: Reservation = { ...MOCK_RESERVATIONS[0], id: 'h-confirmed', driverId, status: 'confirmed' };
      const completedRes: Reservation = { ...MOCK_RESERVATIONS[1], id: 'h-completed', driverId, status: 'completed' };
      useReservationsStore.getState().upsertReservation(activeRes);
      useReservationsStore.getState().upsertReservation(confirmedRes);
      useReservationsStore.getState().upsertReservation(completedRes);

      const history = useReservationsStore.getState().getHistoryForDriver(driverId);
      expect(history.some((r) => r.id === 'h-active')).toBe(false);    // active excluded
      expect(history.some((r) => r.id === 'h-confirmed')).toBe(false); // confirmed excluded
      expect(history.some((r) => r.id === 'h-completed')).toBe(true);  // completed included
    });

    it('returns reservations sorted by createdAt descending', () => {
      // Add a second completed reservation for driver-1
      useReservationsStore.getState().upsertReservation({
        ...MOCK_RESERVATIONS[1],
        id: 'res-older',
        createdAt: '2026-01-01T00:00:00.000Z',
        status: 'cancelled',
      });
      const history = useReservationsStore.getState().getHistoryForDriver('driver-1');
      for (let i = 0; i < history.length - 1; i++) {
        expect(history[i].createdAt >= history[i + 1].createdAt).toBe(true);
      }
    });
  });

  describe('getForOwnerSpaces', () => {
    it('returns all reservations for the given space ids', () => {
      const resos = useReservationsStore
        .getState()
        .getForOwnerSpaces(['space-1', 'space-2']);
      const ids = resos.map((r) => r.id);
      expect(ids).toContain('res-1'); // space-1
      expect(ids).toContain('res-2'); // space-2
      expect(ids).toContain('res-4'); // space-2
    });

    it('excludes reservations for other spaces', () => {
      const resos = useReservationsStore
        .getState()
        .getForOwnerSpaces(['space-1']);
      expect(resos.every((r) => r.spaceId === 'space-1')).toBe(true);
    });

    it('returns empty array for unknown space ids', () => {
      expect(
        useReservationsStore.getState().getForOwnerSpaces(['nonexistent']),
      ).toHaveLength(0);
    });
  });

  describe('expireStale', () => {
    it('marks a pending reservation past its expiresAt as expired', async () => {
      const stale: Reservation = {
        ...MOCK_RESERVATIONS[0],
        id: 'res-stale',
        status: 'pending',
        expiresAt: new Date(Date.now() - 60_000).toISOString(), // 1 min ago
      };
      useReservationsStore.getState().upsertReservation(stale);

      await useReservationsStore.getState().expireStale();

      expect(useReservationsStore.getState().getById('res-stale')?.status).toBe('expired');
    });

    it('marks a confirmed reservation past its expiresAt as expired', async () => {
      const stale: Reservation = {
        ...MOCK_RESERVATIONS[0],
        id: 'res-stale-confirmed',
        status: 'confirmed',
        expiresAt: new Date(Date.now() - 1_000).toISOString(),
      };
      useReservationsStore.getState().upsertReservation(stale);

      await useReservationsStore.getState().expireStale();

      expect(
        useReservationsStore.getState().getById('res-stale-confirmed')?.status,
      ).toBe('expired');
    });

    it('does not expire a reservation whose expiresAt is in the future', async () => {
      const fresh: Reservation = {
        ...MOCK_RESERVATIONS[0],
        id: 'res-fresh',
        status: 'pending',
        expiresAt: new Date(Date.now() + 60_000).toISOString(), // 1 min from now
      };
      useReservationsStore.getState().upsertReservation(fresh);

      await useReservationsStore.getState().expireStale();

      expect(useReservationsStore.getState().getById('res-fresh')?.status).toBe('pending');
    });

    it('does not expire active reservations regardless of expiresAt', async () => {
      // res-1 is active; expireStale should leave it alone
      const before = useReservationsStore.getState().getById('res-1')?.status;
      await useReservationsStore.getState().expireStale();
      expect(useReservationsStore.getState().getById('res-1')?.status).toBe(before);
    });
  });
});
