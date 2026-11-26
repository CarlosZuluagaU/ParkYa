jest.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
  createJSONStorage: jest.fn(() => ({})),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('../../lib/supabase', () => ({
  isSupabaseConfigured: false,
  db: jest.fn(),
  storeKey: (name: string) => `parkya.${name}`,
  uuid: jest.fn(() => 'mock-uuid'),
}));

jest.mock('../../store/useReservationsStore', () => ({
  useReservationsStore: {
    getState: jest.fn(() => ({
      getById: (id: string) =>
        id === 'res-x' ? { id, spaceId: 'space-x', driverId: 'driver-1' } : undefined,
    })),
  },
}));

jest.mock('../../store/useSpacesStore', () => ({
  useSpacesStore: {
    getState: jest.fn(() => ({
      getSpaceById: (id: string) => (id === 'space-x' ? { id, ownerId: 'owner-1' } : undefined),
    })),
  },
}));

jest.mock('../../services/mock/latency', () => ({
  delay: jest.fn(() => Promise.resolve()),
  clone: <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T,
  makeId: (() => {
    let n = 0;
    return (prefix: string) => `${prefix}-${++n}`;
  })(),
}));

import { countUnread, selectConversation, useMessagesStore } from '../../store/useMessagesStore';
import { messagesService } from '../../services/messagesService';
import { canChat, type ChatMessage } from '../../types';

const msg = (over: Partial<ChatMessage>): ChatMessage => ({
  id: 'm',
  reservationId: 'res-x',
  senderId: 'driver-1',
  body: 'hola',
  createdAt: '2026-11-25T10:00:00.000Z',
  ...over,
});

beforeEach(() => {
  jest.useRealTimers();
  useMessagesStore.setState({ messages: [], demoTyping: {} });
});

describe('selectConversation', () => {
  it('filtra por reserva y ordena por fecha', () => {
    const list = [
      msg({ id: 'b', createdAt: '2026-11-25T10:05:00.000Z' }),
      msg({ id: 'other', reservationId: 'res-y' }),
      msg({ id: 'a', createdAt: '2026-11-25T10:01:00.000Z' }),
    ];
    expect(selectConversation(list, 'res-x').map((m) => m.id)).toEqual(['a', 'b']);
  });
});

describe('countUnread', () => {
  const list = [
    msg({ id: '1', senderId: 'owner-1' }),
    msg({ id: '2', senderId: 'owner-1', readAt: '2026-11-25T10:02:00.000Z' }),
    msg({ id: '3', senderId: 'driver-1' }),
    msg({ id: '4', senderId: 'owner-1', reservationId: 'res-y' }),
  ];

  it('cuenta solo lo recibido y sin leer', () => {
    expect(countUnread(list, 'driver-1')).toBe(2);
  });

  it('se limita a las reservas indicadas', () => {
    expect(countUnread(list, 'driver-1', new Set(['res-x']))).toBe(1);
  });
});

describe('useMessagesStore', () => {
  it('send agrega el mensaje y queda confirmado', async () => {
    jest.useFakeTimers();
    await useMessagesStore.getState().send('res-x', 'driver-1', '  Voy en camino  ');
    const [m] = useMessagesStore.getState().messages;
    expect(m.body).toBe('Voy en camino');
    expect(m.senderId).toBe('driver-1');
    expect(m.pending).toBe(false);
    expect(m.failed).toBe(false);
  });

  it('ignora mensajes vacios', async () => {
    await useMessagesStore.getState().send('res-x', 'driver-1', '   ');
    expect(useMessagesStore.getState().messages).toHaveLength(0);
  });

  it('en demo la otra parte lee y responde', async () => {
    jest.useFakeTimers();
    await useMessagesStore.getState().send('res-x', 'driver-1', 'Hola');
    jest.advanceTimersByTime(1500);
    expect(useMessagesStore.getState().demoTyping['res-x']).toBe(true);
    expect(useMessagesStore.getState().messages[0].readAt).toBeDefined();

    jest.advanceTimersByTime(2000);
    const msgs = useMessagesStore.getState().messages;
    expect(msgs).toHaveLength(2);
    expect(msgs[1].senderId).toBe('owner-1');
    expect(useMessagesStore.getState().demoTyping['res-x']).toBe(false);
  });

  it('marca como fallido si el envio falla y permite reintentar', async () => {
    jest.useFakeTimers();
    const spy = jest
      .spyOn(messagesService, 'send')
      .mockRejectedValueOnce(new Error('sin red'));
    await expect(useMessagesStore.getState().send('res-x', 'driver-1', 'Hola')).rejects.toThrow(
      'sin red',
    );
    const failed = useMessagesStore.getState().messages[0];
    expect(failed.failed).toBe(true);

    await useMessagesStore.getState().retry(failed.id);
    expect(useMessagesStore.getState().messages[0].failed).toBe(false);
    spy.mockRestore();
  });

  it('upsertMessage no duplica un mensaje ya enviado', () => {
    useMessagesStore.setState({ messages: [msg({ id: 'x', pending: true })] });
    useMessagesStore.getState().upsertMessage(msg({ id: 'x', readAt: '2026-11-25T10:03:00.000Z' }));
    const msgs = useMessagesStore.getState().messages;
    expect(msgs).toHaveLength(1);
    expect(msgs[0].pending).toBe(false);
    expect(msgs[0].readAt).toBe('2026-11-25T10:03:00.000Z');
  });

  it('markRead solo marca lo recibido', async () => {
    useMessagesStore.setState({
      messages: [msg({ id: 'mine', senderId: 'driver-1' }), msg({ id: 'theirs', senderId: 'owner-1' })],
    });
    await useMessagesStore.getState().markRead('res-x', 'driver-1');
    const [mine, theirs] = useMessagesStore.getState().messages;
    expect(mine.readAt).toBeUndefined();
    expect(theirs.readAt).toBeDefined();
  });
});

describe('canChat', () => {
  const now = new Date('2026-11-25T12:00:00.000Z').getTime();

  it('permite escribir en reservas abiertas', () => {
    expect(canChat({ status: 'confirmed' }, now)).toBe(true);
    expect(canChat({ status: 'active' }, now)).toBe(true);
  });

  it('permite escribir hasta 24 h despues de la salida', () => {
    expect(canChat({ status: 'completed', checkOutTime: '2026-11-25T01:00:00.000Z' }, now)).toBe(true);
    expect(canChat({ status: 'completed', checkOutTime: '2026-11-24T11:00:00.000Z' }, now)).toBe(false);
  });

  it('no permite escribir en canceladas o vencidas', () => {
    expect(canChat({ status: 'cancelled' }, now)).toBe(false);
    expect(canChat({ status: 'expired' }, now)).toBe(false);
  });
});
