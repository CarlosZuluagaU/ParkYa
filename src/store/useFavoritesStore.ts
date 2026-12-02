import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isSupabaseConfigured, storeKey } from '../lib/supabase';
import { driverDataService } from '../services/driverDataService';
import { MOCK_DRIVER } from '../services/mock/users.mock';

interface FavoritesStore {
  spaceIds: string[];
  /** Trae los favoritos del conductor desde el backend (no-op en demo). */
  load: () => Promise<void>;
  toggle: (spaceId: string) => void;
  isFavorite: (spaceId: string) => boolean;
}

/** Espacios marcados como favoritos por el Conductor. Persiste. */
export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      spaceIds: isSupabaseConfigured ? [] : MOCK_DRIVER.favoriteSpaceIds,

      load: async () => {
        if (!isSupabaseConfigured) return;
        set({ spaceIds: await driverDataService.listFavorites() });
      },

      toggle: (spaceId) => {
        const current = get().spaceIds;
        const favorite = !current.includes(spaceId);
        set({
          spaceIds: favorite ? [spaceId, ...current] : current.filter((id) => id !== spaceId),
        });
        driverDataService.setFavorite(spaceId, favorite).catch(() => void get().load());
      },

      isFavorite: (spaceId) => get().spaceIds.includes(spaceId),
    }),
    {
      name: storeKey('favorites'),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ spaceIds: s.spaceIds }),
    },
  ),
);
