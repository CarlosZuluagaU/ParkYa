jest.mock('../../lib/supabase', () => ({
  isSupabaseConfigured: true,
  db: jest.fn(),
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { executionEnvironment: 'storeClient', expoConfig: {} },
  ExecutionEnvironment: { StoreClient: 'storeClient', Bare: 'bare', Standalone: 'standalone' },
}));

import {
  isExpoGo,
  isPushAvailable,
  listenToChatPushTaps,
  parseChatPush,
  registerForPush,
  shouldPresentInForeground,
} from '../../lib/notifications';

describe('parseChatPush', () => {
  it('acepta el payload que manda push.sql', () => {
    expect(parseChatPush({ type: 'chat', reservationId: 'r1', as: 'owner' })).toEqual({
      type: 'chat',
      reservationId: 'r1',
      as: 'owner',
    });
  });

  it('rechaza payloads ajenos o incompletos', () => {
    expect(parseChatPush(undefined)).toBeNull();
    expect(parseChatPush({ type: 'otro', reservationId: 'r1', as: 'owner' })).toBeNull();
    expect(parseChatPush({ type: 'chat', as: 'owner' })).toBeNull();
    expect(parseChatPush({ type: 'chat', reservationId: 'r1', as: 'admin' })).toBeNull();
  });
});

describe('shouldPresentInForeground', () => {
  const data = { type: 'chat', reservationId: 'r1', as: 'driver' };

  it('no avisa del chat que ya esta en pantalla', () => {
    expect(shouldPresentInForeground(data, 'r1')).toBe(false);
  });

  it('avisa si se esta en otra pantalla u otro chat', () => {
    expect(shouldPresentInForeground(data, null)).toBe(true);
    expect(shouldPresentInForeground(data, 'r2')).toBe(true);
  });

  it('muestra cualquier otro tipo de notificacion', () => {
    expect(shouldPresentInForeground({ foo: 1 }, 'r1')).toBe(true);
  });
});

describe('en Expo Go', () => {
  it('el push queda apagado sin romper nada', async () => {
    expect(isExpoGo).toBe(true);
    expect(isPushAvailable).toBe(false);
    await expect(registerForPush()).resolves.toBeUndefined();
    const stop = listenToChatPushTaps(jest.fn());
    expect(() => stop()).not.toThrow();
  });
});
