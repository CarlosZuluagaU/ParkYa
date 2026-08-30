import { create } from 'zustand';

import { DEFAULT_MAP_REGION } from '../services/mock/spaces.mock';
import type { MapRegion, SearchFilters, SpaceAmenities, SpaceType } from '../types';

export const DEFAULT_FILTERS: SearchFilters = {
  radiusKm: 5,
  maxPricePerHour: null,
  types: [],
  amenities: [],
  onlyAvailable: true,
};

interface SearchStore {
  filters: SearchFilters;
  region: MapRegion;
  query: string;
  setQuery: (query: string) => void;
  setRegion: (region: MapRegion) => void;
  setFilters: (patch: Partial<SearchFilters>) => void;
  toggleType: (type: SpaceType) => void;
  toggleAmenity: (amenity: keyof SpaceAmenities) => void;
  resetFilters: () => void;
}

/** No persiste, pero SI sobrevive a navegar a SpaceDetail y volver. */
export const useSearchStore = create<SearchStore>((set, get) => ({
  filters: DEFAULT_FILTERS,
  region: DEFAULT_MAP_REGION,
  query: '',

  setQuery: (query) => set({ query }),
  setRegion: (region) => set({ region }),
  setFilters: (patch) => set({ filters: { ...get().filters, ...patch } }),

  toggleType: (type) => {
    const types = get().filters.types;
    set({
      filters: {
        ...get().filters,
        types: types.includes(type)
          ? types.filter((t) => t !== type)
          : [...types, type],
      },
    });
  },

  toggleAmenity: (amenity) => {
    const amenities = get().filters.amenities;
    set({
      filters: {
        ...get().filters,
        amenities: amenities.includes(amenity)
          ? amenities.filter((a) => a !== amenity)
          : [...amenities, amenity],
      },
    });
  },

  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
}));
