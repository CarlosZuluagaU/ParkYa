import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { spacesService } from '../services/spacesService';
import { MOCK_SPACES } from '../services/mock/spaces.mock';
import type { Coordinates, SearchFilters, Space, SpaceStatus } from '../types';
import { haversineDistanceKm } from '../utils/geo';

interface SpacesStore {
  spaces: Space[];
  hydrated: boolean;
  /** Rellena desde la "API" mock si el store aun no tiene datos. */
  load: () => Promise<void>;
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
      spaces: MOCK_SPACES,
      hydrated: false,

      load: async () => {
        if (get().hydrated || get().spaces.length > 0) {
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
        const res = await spacesService.update(id, patch);
        set({
          spaces: get().spaces.map((s) => (s.id === id ? { ...s, ...res.patch } : s)),
        });
      },

      toggleStatus: (id, next) => {
        set({
          spaces: get().spaces.map((s) => {
            if (s.id !== id) return s;
            const resolved: SpaceStatus =
              next ?? (s.status === 'disabled' ? 'available' : 'disabled');
            return { ...s, status: resolved, updatedAt: new Date().toISOString() };
          }),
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
      name: 'parkya.spaces',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ spaces: s.spaces }),
    },
  ),
);
