import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MOCK_VEHICLES } from '../services/mock/vehicles.mock';
import { makeId } from '../services/mock/latency';
import type { Vehicle } from '../types';

interface VehiclesStore {
  vehicles: Vehicle[];
  addVehicle: (input: Omit<Vehicle, 'id'>) => Vehicle;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void;
  removeVehicle: (id: string) => void;
  setDefault: (id: string) => void;
  // selectores
  getByOwner: (ownerId: string) => Vehicle[];
  getDefault: (ownerId: string) => Vehicle | undefined;
}

export const useVehiclesStore = create<VehiclesStore>()(
  persist(
    (set, get) => ({
      vehicles: MOCK_VEHICLES,

      addVehicle: (input) => {
        const vehicle: Vehicle = { ...input, id: makeId('veh') };
        const shouldBeDefault =
          vehicle.isDefault || get().getByOwner(vehicle.ownerId).length === 0;
        set({
          vehicles: [
            ...get().vehicles.map((v) =>
              shouldBeDefault && v.ownerId === vehicle.ownerId
                ? { ...v, isDefault: false }
                : v,
            ),
            { ...vehicle, isDefault: shouldBeDefault },
          ],
        });
        return vehicle;
      },

      updateVehicle: (id, patch) => {
        set({
          vehicles: get().vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v)),
        });
      },

      removeVehicle: (id) => {
        set({ vehicles: get().vehicles.filter((v) => v.id !== id) });
      },

      setDefault: (id) => {
        const target = get().vehicles.find((v) => v.id === id);
        if (!target) return;
        set({
          vehicles: get().vehicles.map((v) =>
            v.ownerId === target.ownerId ? { ...v, isDefault: v.id === id } : v,
          ),
        });
      },

      getByOwner: (ownerId) => get().vehicles.filter((v) => v.ownerId === ownerId),

      getDefault: (ownerId) => {
        const owned = get().vehicles.filter((v) => v.ownerId === ownerId);
        return owned.find((v) => v.isDefault) ?? owned[0];
      },
    }),
    {
      name: 'parkya.vehicles',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ vehicles: s.vehicles }),
    },
  ),
);
