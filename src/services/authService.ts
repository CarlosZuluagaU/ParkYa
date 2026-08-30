import type { AppUser } from '../types';
import { clone, delay } from './mock/latency';
import { MOCK_CREDENTIALS, MOCK_DRIVER, MOCK_USERS } from './mock/users.mock';

export const authService = {
  /** Login del portal Negocios (owner). */
  async loginOwner(email: string, password: string): Promise<AppUser> {
    await delay(500);
    const entry = MOCK_CREDENTIALS[email.trim().toLowerCase()];
    if (!entry || entry.password !== password) {
      throw new Error('Correo o contrasena incorrectos.');
    }
    const user = MOCK_USERS.find((u) => u.id === entry.userId);
    if (!user) throw new Error('Usuario no encontrado.');
    return clone(user);
  },

  /** Entrada rapida del Conductor (sin credenciales en esta etapa). */
  async enterAsDriver(): Promise<AppUser> {
    await delay(200);
    return clone(MOCK_DRIVER);
  },

  async logout(): Promise<void> {
    await delay(150);
  },
};
