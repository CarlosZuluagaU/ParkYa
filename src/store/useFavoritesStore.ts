import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MOCK_DRIVER } from '../services/mock/users.mock';

interface FavoritesStore {
  spaceIds: string[];
  toggle: (spaceId: string) => void;
  isFavorite: (spaceId: string) => boolean;
}

/** Espacios marcados como favoritos por el Conductor. Persiste. */
export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      spaceIds: MOCK_DRIVER.favoriteSpaceIds,

      toggle: (spaceId) => {
        const current = get().spaceIds;
        set({
          spaceIds: current.includes(spaceId)
            ? current.filter((id) => id !== spaceId)
            : [spaceId, ...current],
        });
      },

      isFavorite: (spaceId) => get().spaceIds.includes(spaceId),
    }),
    {
      name: 'parkya.favorites',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
