import { create } from 'zustand';

import type { Coordinates } from '../types';

export type LocationPermission = 'undetermined' | 'granted' | 'denied';

interface LocationStore {
  coords: Coordinates | null;
  permission: LocationPermission;
  loading: boolean;
  setCoords: (coords: Coordinates) => void;
  setPermission: (permission: LocationPermission) => void;
  setLoading: (loading: boolean) => void;
}

/** No persiste: la ubicacion se vuelve a pedir en cada arranque. */
export const useLocationStore = create<LocationStore>((set) => ({
  coords: null,
  permission: 'undetermined',
  loading: false,
  setCoords: (coords) => set({ coords }),
  setPermission: (permission) => set({ permission }),
  setLoading: (loading) => set({ loading }),
}));
