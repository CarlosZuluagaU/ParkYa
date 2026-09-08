import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  CreateReservationInput,
  reservationsService,
} from '../services/reservationsService';
import { MOCK_RESERVATIONS } from '../services/mock/reservations.mock';
import type { Reservation } from '../types';
import { OPEN_RESERVATION_STATUSES } from '../types';

interface ReservationsStore {
  reservations: Reservation[];
  createReservation: (input: CreateReservationInput) => Promise<Reservation>;
  checkIn: (id: string) => Promise<void>;
  checkOut: (id: string) => Promise<void>;
  cancel: (id: string) => Promise<void>;
  /** Alarga la sesion activa `hours` horas mas (ajusta `endTime`). */
  extend: (id: string, hours: number) => void;
  /** Owner: pasa una reserva pendiente a confirmada. */
  confirm: (id: string) => void;
  /** Owner: rechaza una reserva pendiente (equivale a cancelarla). */
  reject: (id: string) => Promise<void>;
  // selectores
  getById: (id: string) => Reservation | undefined;
  getActiveForDriver: (driverId: string) => Reservation | undefined;
  getHistoryForDriver: (driverId: string) => Reservation[];
  getForOwnerSpaces: (spaceIds: string[]) => Reservation[];
}

export const useReservationsStore = create<ReservationsStore>()(
  persist(
    (set, get) => ({
      reservations: MOCK_RESERVATIONS,

      createReservation: async (input) => {
        const created = await reservationsService.create(input);
        set({ reservations: [created, ...get().reservations] });
        return created;
      },

      checkIn: async (id) => {
        const res = await reservationsService.checkIn(id);
        set({
          reservations: get().reservations.map((r) =>
            r.id === id ? { ...r, status: 'active', checkInTime: res.checkInTime } : r,
          ),
        });
      },

      checkOut: async (id) => {
        const current = get().reservations.find((r) => r.id === id);
        if (!current?.checkInTime) return;
        const res = await reservationsService.checkOut(
          id,
          current.checkInTime,
          current.pricePerHourSnapshot,
        );
        set({
          reservations: get().reservations.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: 'completed',
                  checkOutTime: res.checkOutTime,
                  durationMinutes: res.durationMinutes,
                  subtotal: res.subtotal,
                  fees: res.fees,
                  total: res.total,
                }
              : r,
          ),
        });
      },

      cancel: async (id) => {
        await reservationsService.cancel(id);
        set({
          reservations: get().reservations.map((r) =>
            r.id === id ? { ...r, status: 'cancelled' } : r,
          ),
        });
      },

      extend: (id, hours) => {
        set({
          reservations: get().reservations.map((r) => {
            if (r.id !== id) return r;
            const base = r.endTime ? new Date(r.endTime) : new Date();
            const endTime = new Date(base.getTime() + hours * 3_600_000).toISOString();
            return { ...r, endTime };
          }),
        });
      },

      confirm: (id) => {
        set({
          reservations: get().reservations.map((r) =>
            r.id === id ? { ...r, status: 'confirmed' } : r,
          ),
        });
      },

      reject: async (id) => {
        await reservationsService.cancel(id);
        set({
          reservations: get().reservations.map((r) =>
            r.id === id ? { ...r, status: 'cancelled' } : r,
          ),
        });
      },

      getById: (id) => get().reservations.find((r) => r.id === id),

      getActiveForDriver: (driverId) =>
        get().reservations.find(
          (r) =>
            r.driverId === driverId &&
            (r.status === 'active' || r.status === 'confirmed' || r.status === 'pending'),
        ),

      getHistoryForDriver: (driverId) =>
        get()
          .reservations.filter(
            (r) => r.driverId === driverId && !OPEN_RESERVATION_STATUSES.includes(r.status),
          )
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

      getForOwnerSpaces: (spaceIds) =>
        get()
          .reservations.filter((r) => spaceIds.includes(r.spaceId))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }),
    {
      name: 'parkya.reservations',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ reservations: s.reservations }),
    },
  ),
);
