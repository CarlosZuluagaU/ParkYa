import { db, isSupabaseConfigured } from '../lib/supabase';
import type { Vehicle } from '../types';
import { vehicleFromRow, vehicleToRow } from './mappers';

/**
 * Vehiculos y favoritos del conductor en el backend. Los stores aplican el
 * cambio localmente primero y luego llaman aca; en modo demo no hace nada.
 */
export const driverDataService = {
  async listVehicles(): Promise<Vehicle[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await db().from('vehicles').select('*');
    if (error) throw new Error(error.message);
    return (data ?? []).map(vehicleFromRow);
  },

  async saveVehicles(vehicles: Vehicle[]): Promise<void> {
    if (!isSupabaseConfigured || vehicles.length === 0) return;
    const { error } = await db().from('vehicles').upsert(vehicles.map(vehicleToRow));
    if (error) throw new Error(error.message);
  },

  async removeVehicle(id: string): Promise<void> {
    if (!isSupabaseConfigured) return;
    const { error } = await db().from('vehicles').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  async listFavorites(): Promise<string[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await db()
      .from('favorites')
      .select('space_id')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => r.space_id as string);
  },

  /** El backend asigna el conductor (sesion actual) y RLS limita a sus filas. */
  async setFavorite(spaceId: string, favorite: boolean): Promise<void> {
    if (!isSupabaseConfigured) return;
    const query = favorite
      ? db().from('favorites').upsert({ space_id: spaceId })
      : db().from('favorites').delete().eq('space_id', spaceId);
    const { error } = await query;
    if (error) throw new Error(error.message);
  },
};
