import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isSupabaseConfigured, storeKey } from '../lib/supabase';
import { spacesService } from '../services/spacesService';
import { MOCK_SPACES } from '../services/mock/spaces.mock';
import type { Coordinates, SearchFilters, Space, SpaceStatus } from '../types';
import { haversineDistanceKm } from '../utils/geo';

interface SpacesStore {
  spaces: Space[];
  hydrated: boolean;
  /** Trae los espacios del backend; en modo demo solo rellena si esta vacio. */
  load: () => Promise<void>;
  /** Aplica un cambio que llega por tiempo real. */
  upsertSpace: (space: Space) => void;
  removeSpace: (id: string) => void;
  /**
   * Modo demo: suma/resta cupos y ajusta el estado, como hace el backend al
   * reservar, cancelar, vencer o registrar la salida.
   */
  adjustSlots: (id: string, delta: number) => void;
  addSpace: (input: Omit<Space, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Space>;
  updateSpace: (id: string, patch: Partial<Space>) => Promise<void>;
  toggleStatus: (id: string, next?: SpaceStatus) => void;
  // selectores
  getSpaceById: (id: string) => Space | undefined;
  getSpacesByOwner: (ownerId: string) => Space[];
  searchSpaces: (filters: SearchFilters, origin?: Coordinates) => Space[];
}

export const useSpacesStore = create<SpacesStore>()(
  persist(
    (set, get) => ({
      spaces: isSupabaseConfigured ? [] : MOCK_SPACES,
      hydrated: false,

      load: async () => {
        if (!isSupabaseConfigured && (get().hydrated || get().spaces.length > 0)) {
          set({ hydrated: true });
          return;
        }
        const spaces = await spacesService.list();
        set({ spaces, hydrated: true });
      },

      addSpace: async (input) => {
        const created = await spacesService.create(input);
        set({ spaces: [created, ...get().spaces] });
        return created;
      },

      updateSpace: async (id, patch) => {
        const saved = await spacesService.update(id, patch);
        set({
          spaces: get().spaces.map((s) => (s.id === id ? { ...s, ...saved } : s)),
        });
      },

      upsertSpace: (space) => {
        const exists = get().spaces.some((s) => s.id === space.id);
        set({
          spaces: exists
            ? get().spaces.map((s) => (s.id === space.id ? space : s))
            : [space, ...get().spaces],
        });
      },

      removeSpace: (id) => {
        set({ spaces: get().spaces.filter((s) => s.id !== id) });
      },

      adjustSlots: (id, delta) => {
        set({
          spaces: get().spaces.map((s) => {
            if (s.id !== id) return s;
            const availableSlots = Math.max(0, Math.min(s.totalSlots, s.availableSlots + delta));
            const status: SpaceStatus =
              s.status === 'disabled' ? 'disabled' : availableSlots === 0 ? 'occupied' : 'available';
            return { ...s, availableSlots, status };
          }),
        });
      },

      toggleStatus: (id, next) => {
        const current = get().spaces.find((s) => s.id === id);
        if (!current) return;
        const resolved: SpaceStatus =
          next ?? (current.status === 'disabled' ? 'available' : 'disabled');
        set({
          spaces: get().spaces.map((s) =>
            s.id === id ? { ...s, status: resolved, updatedAt: new Date().toISOString() } : s,
          ),
        });
        // El cambio ya se ve; si el backend lo rechaza se vuelve al estado previo.
        spacesService.update(id, { status: resolved }).catch(() => {
          set({ spaces: get().spaces.map((s) => (s.id === id ? current : s)) });
        });
      },

      getSpaceById: (id) => get().spaces.find((s) => s.id === id),

      getSpacesByOwner: (ownerId) => get().spaces.filter((s) => s.ownerId === ownerId),

      searchSpaces: (filters, origin) => {
        return get()
          .spaces.filter((s) => {
            if (filters.onlyAvailable && s.status !== 'available') return false;
            if (filters.types.length > 0 && !filters.types.includes(s.type)) return false;
            if (
              filters.maxPricePerHour != null &&
              s.pricePerHour > filters.maxPricePerHour
            ) {
              return false;
            }
            if (
              filters.amenities.length > 0 &&
              !filters.amenities.every((a) => s.amenities[a])
            ) {
              return false;
            }
            if (origin) {
              const d = haversineDistanceKm(origin, s.coordinates);
              if (d > filters.radiusKm) return false;
            }
            return true;
          })
          .sort((a, b) => {
            if (!origin) return a.pricePerHour - b.pricePerHour;
            return (
              haversineDistanceKm(origin, a.coordinates) -
              haversineDistanceKm(origin, b.coordinates)
            );
          });
      },
    }),
    {
      name: storeKey('spaces'),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ spaces: s.spaces }),
      // v2: se agregaron parqueaderos mock. Conserva lo que ya estaba guardado
      // (cupos, cambios del negocio) y suma los mocks que falten.
      // v3: los mocks se mudaron de Medellin a Rionegro. Se reemplazan los mocks
      // guardados por los nuevos y se conservan los espacios creados en la app.
      version: 3,
      migrate: (persisted, version) => {
        const saved = (persisted as { spaces?: Space[] } | undefined)?.spaces ?? [];
        if (isSupabaseConfigured) return { spaces: saved };
        const mockIds = new Set(MOCK_SPACES.map((s) => s.id));
        const kept = version < 3 ? saved.filter((s) => !mockIds.has(s.id)) : saved;
        const ids = new Set(kept.map((s) => s.id));
        return { spaces: [...kept, ...MOCK_SPACES.filter((s) => !ids.has(s.id))] };
      },
    },
  ),
);
