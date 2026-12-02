// Mock entire supabase module — avoids expo-sqlite/localStorage/install side effect
jest.mock('../../lib/supabase', () => ({
  isSupabaseConfigured: false,
  db: jest.fn(),
  storeKey: (name: string) => `parkya.${name}`,
  uuid: jest.fn(() => 'mock-uuid'),
}));

// Speed up mock delays
jest.mock('../../services/mock/latency', () => ({
  delay: jest.fn(() => Promise.resolve()),
  clone: (v: unknown) => JSON.parse(JSON.stringify(v)),
  makeId: jest.fn((prefix: string) => `${prefix}-test`),
}));

import { authService } from '../../services/authService';
import { MOCK_DRIVER, MOCK_OWNER } from '../../services/mock/users.mock';

describe('authService — mock (demo) mode', () => {
  describe('login', () => {
    it('returns the owner user for valid credentials', async () => {
      const user = await authService.login(
        'negocios@elpobladoparking.co',
        'parkya',
        'owner',
      );
      expect(user.id).toBe(MOCK_OWNER.id);
      expect(user.role).toBe('owner');
      expect(user.email).toBe(MOCK_OWNER.email);
    });

    it('is case-insensitive on the email address', async () => {
      const user = await authService.login(
        'Negocios@ElPobladoParking.co',
        'parkya',
        'owner',
      );
      expect(user.id).toBe(MOCK_OWNER.id);
    });

    it('throws for a wrong password', async () => {
      await expect(
        authService.login('negocios@elpobladoparking.co', 'wrongpass', 'owner'),
      ).rejects.toThrow('Correo o contrasena incorrectos.');
    });

    it('throws for an unknown email', async () => {
      await expect(
        authService.login('nobody@example.com', 'parkya', 'owner'),
      ).rejects.toThrow('Correo o contrasena incorrectos.');
    });

    it('returns a deep clone — mutating the result does not affect the mock store', async () => {
      const user1 = await authService.login(
        'negocios@elpobladoparking.co',
        'parkya',
        'owner',
      ) as any;
      user1.fullName = 'Mutated';
      const user2 = await authService.login(
        'negocios@elpobladoparking.co',
        'parkya',
        'owner',
      );
      expect(user2.fullName).toBe(MOCK_OWNER.fullName);
    });
  });

  describe('register', () => {
    it('throws when the backend is not configured', async () => {
      await expect(
        authService.register({
          role: 'driver',
          fullName: 'Test User',
          email: 'test@example.com',
          password: '123456',
        }),
      ).rejects.toThrow('El registro necesita el backend configurado.');
    });
  });

  describe('enterAsDriver', () => {
    it('returns a user with the driver role', async () => {
      const user = await authService.enterAsDriver();
      expect(user.role).toBe('driver');
      expect(user.id).toBe(MOCK_DRIVER.id);
    });

    it('returns a deep clone of MOCK_DRIVER', async () => {
      const a = await authService.enterAsDriver() as any;
      a.fullName = 'Mutated';
      const b = await authService.enterAsDriver();
      expect(b.fullName).toBe(MOCK_DRIVER.fullName);
    });
  });

  describe('restore', () => {
    it('returns null in mock mode (no backend session)', async () => {
      const user = await authService.restore();
      expect(user).toBeNull();
    });
  });

  describe('logout', () => {
    it('resolves without throwing in mock mode', async () => {
      await expect(authService.logout()).resolves.toBeUndefined();
    });
  });
});
