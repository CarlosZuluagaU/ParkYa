import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isSupabaseConfigured, storeKey } from '../lib/supabase';
import {
  CreateReservationInput,
  reservationsService,
} from '../services/reservationsService';
import { MOCK_RESERVATIONS } from '../services/mock/reservations.mock';
import type { Reservation, ReservationStatus } from '../types';
import { OPEN_RESERVATION_STATUSES } from '../types';
import { useSpacesStore } from './useSpacesStore';

/** Estados que devuelven el cupo al espacio. */
const FREES_SLOT: ReservationStatus[] = ['completed', 'cancelled', 'expired'];

interface ReservationsStore {
  reservations: Reservation[];
  /** Trae del backend las reservas visibles para el usuario (no-op en demo). */
  load: () => Promise<void>;
  /** Aplica un cambio que llega por tiempo real. */
  upsertReservation: (reservation: Reservation) => void;
  /**
   * Revisa las reservas sin entrada cuyo plazo ya paso. En demo las vence y
   * libera el cupo; con backend (que las vence solo) vuelve a consultarlas.
   */
  expireStale: () => Promise<void>;
  createReservation: (input: CreateReservationInput) => Promise<Reservation>;
  checkIn: (id: string) => Promise<void>;
  checkOut: (id: string) => Promise<void>;
  cancel: (id: string) => Promise<void>;
  /** Alarga la sesion activa `hours` horas mas (ajusta `endTime`). */
  extend: (id: string, hours: number) => Promise<void>;
  /** Owner: pasa una reserva pendiente a confirmada. */
  confirm: (id: string) => Promise<void>;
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
    (set, get) => {
      /** Ejecuta la operacion en el servicio y mezcla el resultado en el store. */
      const mutate = async (
        id: string,
        op: (current: Reservation) => Promise<Partial<Reservation>>,
      ): Promise<void> => {
        const current = get().reservations.find((r) => r.id === id);
        if (!current) return;
        const patch = await op(current);
        set({
          reservations: get().reservations.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        });
        // Con backend los cupos los mueve el servidor y llegan por tiempo real.
        if (!isSupabaseConfigured && patch.status && FREES_SLOT.includes(patch.status)) {
          useSpacesStore.getState().adjustSlots(current.spaceId, 1);
        }
      };

      return {
      reservations: isSupabaseConfigured ? [] : MOCK_RESERVATIONS,

      load: async () => {
        if (!isSupabaseConfigured) return;
        set({ reservations: await reservationsService.list() });
      },

      upsertReservation: (reservation) => {
        const exists = get().reservations.some((r) => r.id === reservation.id);
        set({
          reservations: exists
            ? get().reservations.map((r) => (r.id === reservation.id ? reservation : r))
            : [reservation, ...get().reservations],
        });
      },

      createReservation: async (input) => {
        const created = await reservationsService.create(input);
        get().upsertReservation(created);
        if (!isSupabaseConfigured) useSpacesStore.getState().adjustSlots(created.spaceId, -1);
        return created;
      },

      expireStale: async () => {
        const now = Date.now();
        const stale = get().reservations.filter(
          (r) =>
            (r.status === 'pending' || r.status === 'confirmed') &&
            r.expiresAt != null &&
            new Date(r.expiresAt).getTime() <= now,
        );
        if (stale.length === 0) return;

        if (isSupabaseConfigured) {
          const fresh = await Promise.all(
            stale.map((r) => reservationsService.getById(r.id).catch(() => undefined)),
          );
          fresh.forEach((r) => r && get().upsertReservation(r));
          return;
        }

        const ids = new Set(stale.map((r) => r.id));
        set({
          reservations: get().reservations.map((r) =>
            ids.has(r.id) ? { ...r, status: 'expired' } : r,
          ),
        });
        stale.forEach((r) => useSpacesStore.getState().adjustSlots(r.spaceId, 1));
      },

      checkIn: (id) => mutate(id, reservationsService.checkIn),

      checkOut: async (id) => {
        if (!get().getById(id)?.checkInTime) return;
        await mutate(id, reservationsService.checkOut);
      },

      cancel: (id) => mutate(id, reservationsService.cancel),

      extend: (id, hours) => mutate(id, (r) => reservationsService.extend(r, hours)),

      confirm: (id) => mutate(id, reservationsService.confirm),

      reject: (id) => mutate(id, reservationsService.cancel),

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
      };
    },
    {
      name: storeKey('reservations'),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ reservations: s.reservations }),
    },
  ),
);
