import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isSupabaseConfigured, storeKey, uuid } from '../lib/supabase';
import { driverDataService } from '../services/driverDataService';
import { MOCK_VEHICLES } from '../services/mock/vehicles.mock';
import { makeId } from '../services/mock/latency';
import type { Vehicle } from '../types';

interface VehiclesStore {
  vehicles: Vehicle[];
  /** Trae los vehiculos del conductor desde el backend (no-op en demo). */
  load: () => Promise<void>;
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
    (set, get) => {
      /**
       * Sube al backend los vehiculos del dueno tras un cambio local; si
       * falla, se recarga para volver a lo que realmente quedo guardado.
       */
      const pushOwner = (ownerId: string) => {
        driverDataService
          .saveVehicles(get().vehicles.filter((v) => v.ownerId === ownerId))
          .catch(() => void get().load());
      };

      return {
      vehicles: isSupabaseConfigured ? [] : MOCK_VEHICLES,

      load: async () => {
        if (!isSupabaseConfigured) return;
        set({ vehicles: await driverDataService.listVehicles() });
      },

      addVehicle: (input) => {
        const vehicle: Vehicle = {
          ...input,
          id: isSupabaseConfigured ? uuid() : makeId('veh'),
        };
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
        pushOwner(vehicle.ownerId);
        return vehicle;
      },

      updateVehicle: (id, patch) => {
        set({
          vehicles: get().vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v)),
        });
        const owner = get().vehicles.find((v) => v.id === id)?.ownerId;
        if (owner) pushOwner(owner);
      },

      removeVehicle: (id) => {
        set({ vehicles: get().vehicles.filter((v) => v.id !== id) });
        driverDataService.removeVehicle(id).catch(() => void get().load());
      },

      setDefault: (id) => {
        const target = get().vehicles.find((v) => v.id === id);
        if (!target) return;
        set({
          vehicles: get().vehicles.map((v) =>
            v.ownerId === target.ownerId ? { ...v, isDefault: v.id === id } : v,
          ),
        });
        pushOwner(target.ownerId);
      },

      getByOwner: (ownerId) => get().vehicles.filter((v) => v.ownerId === ownerId),

      getDefault: (ownerId) => {
        const owned = get().vehicles.filter((v) => v.ownerId === ownerId);
        return owned.find((v) => v.isDefault) ?? owned[0];
      },
      };
    },
    {
      name: storeKey('vehicles'),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ vehicles: s.vehicles }),
    },
  ),
);
