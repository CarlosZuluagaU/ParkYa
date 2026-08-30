import type { Space } from '../types';
import { MOCK_SPACES } from './mock/spaces.mock';
import { clone, delay, makeId } from './mock/latency';

/**
 * Capa "API" mock para espacios. Los stores llaman a estas funciones; el dia
 * que exista backend solo se cambia el cuerpo por `fetch(...)`.
 */
export const spacesService = {
  async list(): Promise<Space[]> {
    await delay();
    return clone(MOCK_SPACES);
  },

  async getById(id: string): Promise<Space | undefined> {
    await delay(200);
    return clone(MOCK_SPACES.find((s) => s.id === id));
  },

  async create(input: Omit<Space, 'id' | 'createdAt' | 'updatedAt'>): Promise<Space> {
    await delay();
    const iso = new Date().toISOString();
    return { ...clone(input), id: makeId('space'), createdAt: iso, updatedAt: iso };
  },

  async update(id: string, patch: Partial<Space>): Promise<{ id: string; patch: Partial<Space> }> {
    await delay();
    return { id, patch: { ...clone(patch), updatedAt: new Date().toISOString() } };
  },
};
