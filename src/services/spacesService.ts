import { db, isSupabaseConfigured } from '../lib/supabase';
import type { Space } from '../types';
import { spaceFromRow, spaceToRow } from './mappers';
import { MOCK_SPACES } from './mock/spaces.mock';
import { clone, delay, makeId } from './mock/latency';

/**
 * Capa "API" de espacios. Con Supabase configurado habla con el backend; si
 * no, responde con los mocks (modo demo).
 */
export const spacesService = {
  async list(): Promise<Space[]> {
    if (!isSupabaseConfigured) {
      await delay();
      return clone(MOCK_SPACES);
    }
    const { data, error } = await db()
      .from('spaces')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(spaceFromRow);
  },

  async create(input: Omit<Space, 'id' | 'createdAt' | 'updatedAt'>): Promise<Space> {
    if (!isSupabaseConfigured) {
      await delay();
      const iso = new Date().toISOString();
      return { ...clone(input), id: makeId('space'), createdAt: iso, updatedAt: iso };
    }
    const { data, error } = await db()
      .from('spaces')
      .insert(spaceToRow(input))
      .select()
      .single();
    if (error || !data) throw new Error(error?.message ?? 'No se pudo crear el espacio.');
    return spaceFromRow(data);
  },

  /** Devuelve los campos a mezclar en el store. */
  async update(id: string, patch: Partial<Space>): Promise<Partial<Space>> {
    if (!isSupabaseConfigured) {
      await delay();
      return { ...clone(patch), updatedAt: new Date().toISOString() };
    }
    const { data, error } = await db()
      .from('spaces')
      .update(spaceToRow(patch))
      .eq('id', id)
      .select()
      .single();
    if (error || !data) throw new Error(error?.message ?? 'No se pudo guardar el espacio.');
    return spaceFromRow(data);
  },
};
