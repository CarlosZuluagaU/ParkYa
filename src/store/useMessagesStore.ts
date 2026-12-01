import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isSupabaseConfigured, storeKey, uuid } from '../lib/supabase';
import { messagesService } from '../services/messagesService';
import { DEMO_REPLIES, MOCK_MESSAGES } from '../services/mock/messages.mock';
import { makeId } from '../services/mock/latency';
import type { ChatMessage } from '../types';
import { MESSAGE_MAX_LENGTH } from '../types';
import { useReservationsStore } from './useReservationsStore';
import { useSpacesStore } from './useSpacesStore';

/** Cuanto tarda la otra parte en "responder" en modo demo. */
const DEMO_TYPING_MS = 1200;
const DEMO_REPLY_MS = 2600;

interface MessagesStore {
  messages: ChatMessage[];
  /** Solo demo: conversaciones en las que la otra parte esta escribiendo. */
  demoTyping: Record<string, boolean>;
  /** Trae del backend los mensajes visibles (no-op en demo). */
  load: () => Promise<void>;
  /** Trae de nuevo una conversacion y aplica lo que falte (no-op en demo). */
  refreshConversation: (reservationId: string) => Promise<void>;
  /** Aplica un mensaje que llega por tiempo real o del servidor. */
  upsertMessage: (message: ChatMessage) => void;
  send: (reservationId: string, senderId: string, body: string) => Promise<void>;
  /** Reintenta un mensaje que fallo al enviarse. */
  retry: (id: string) => Promise<void>;
  /** Marca como leidos los mensajes que `readerId` recibio en la conversacion. */
  markRead: (reservationId: string, readerId: string) => Promise<void>;
}

const byDate = (a: ChatMessage, b: ChatMessage) => a.createdAt.localeCompare(b.createdAt);

/** Mensajes de una conversacion en orden cronologico. */
export function selectConversation(messages: ChatMessage[], reservationId: string): ChatMessage[] {
  return messages.filter((m) => m.reservationId === reservationId).sort(byDate);
}

/** Mensajes sin leer que recibio `userId`, opcionalmente solo en algunas reservas. */
export function countUnread(
  messages: ChatMessage[],
  userId: string,
  reservationIds?: ReadonlySet<string>,
): number {
  let n = 0;
  for (const m of messages) {
    if (m.senderId === userId || m.readAt) continue;
    if (reservationIds && !reservationIds.has(m.reservationId)) continue;
    n += 1;
  }
  return n;
}

export const useMessagesStore = create<MessagesStore>()(
  persist(
    (set, get) => {
      const patchMessage = (id: string, patch: Partial<ChatMessage>) =>
        set({ messages: get().messages.map((m) => (m.id === id ? { ...m, ...patch } : m)) });

      const deliver = async (message: ChatMessage): Promise<void> => {
        try {
          const saved = await messagesService.send(message);
          // En demo el servicio no conoce al remitente: se conserva el local.
          patchMessage(message.id, {
            ...saved,
            senderId: saved.senderId || message.senderId,
            pending: false,
            failed: false,
          });
        } catch (e) {
          patchMessage(message.id, { pending: false, failed: true });
          throw e;
        }
        if (!isSupabaseConfigured) simulateReply(message);
      };

      /** Modo demo: la otra parte lee el mensaje, escribe y responde. */
      const simulateReply = (sent: ChatMessage) => {
        const reservation = useReservationsStore.getState().getById(sent.reservationId);
        if (!reservation) return;
        const ownerId = useSpacesStore.getState().getSpaceById(reservation.spaceId)?.ownerId;
        const fromDriver = sent.senderId === reservation.driverId;
        const replierId = fromDriver ? ownerId : reservation.driverId;
        if (!replierId) return;
        const { reservationId } = sent;

        setTimeout(() => {
          const now = new Date().toISOString();
          set({
            messages: get().messages.map((m) =>
              m.reservationId === reservationId && m.senderId !== replierId && !m.readAt
                ? { ...m, readAt: now }
                : m,
            ),
            demoTyping: { ...get().demoTyping, [reservationId]: true },
          });
        }, DEMO_TYPING_MS);

        setTimeout(() => {
          const replies = DEMO_REPLIES[fromDriver ? 'owner' : 'driver'];
          const already = get().messages.filter(
            (m) => m.reservationId === reservationId && m.senderId === replierId,
          ).length;
          get().upsertMessage({
            id: makeId('msg'),
            reservationId,
            senderId: replierId,
            body: replies[already % replies.length],
            createdAt: new Date().toISOString(),
          });
          set({ demoTyping: { ...get().demoTyping, [reservationId]: false } });
        }, DEMO_REPLY_MS);
      };

      return {
        messages: isSupabaseConfigured ? [] : MOCK_MESSAGES,
        demoTyping: {},

        load: async () => {
          if (!isSupabaseConfigured) return;
          const fresh = await messagesService.list();
          // Conserva los que aun se estan enviando o fallaron.
          const local = get().messages.filter((m) => m.pending || m.failed);
          const ids = new Set(fresh.map((m) => m.id));
          set({ messages: [...fresh, ...local.filter((m) => !ids.has(m.id))] });
        },

        refreshConversation: async (reservationId) => {
          if (!isSupabaseConfigured) return;
          const fresh = await messagesService.listConversation(reservationId);
          const current = new Map(get().messages.map((m) => [m.id, m]));
          const changed = fresh.filter((m) => {
            const local = current.get(m.id);
            return !local || local.pending || local.failed || local.readAt !== m.readAt;
          });
          if (changed.length === 0) return;
          const byId = new Map(changed.map((m) => [m.id, m]));
          set({
            messages: [
              ...get().messages.map((m) => {
                const f = byId.get(m.id);
                return f ? { ...m, ...f, pending: false, failed: false } : m;
              }),
              ...changed.filter((m) => !current.has(m.id)),
            ],
          });
        },

        upsertMessage: (message) => {
          const exists = get().messages.some((m) => m.id === message.id);
          if (exists) {
            patchMessage(message.id, { ...message, pending: false, failed: false });
          } else {
            set({ messages: [...get().messages, message] });
          }
        },

        send: async (reservationId, senderId, body) => {
          const text = body.trim().slice(0, MESSAGE_MAX_LENGTH);
          if (!text) return;
          const message: ChatMessage = {
            id: isSupabaseConfigured ? uuid() : makeId('msg'),
            reservationId,
            senderId,
            body: text,
            createdAt: new Date().toISOString(),
            pending: true,
          };
          set({ messages: [...get().messages, message] });
          await deliver(message);
        },

        retry: async (id) => {
          const message = get().messages.find((m) => m.id === id);
          if (!message?.failed) return;
          patchMessage(id, { pending: true, failed: false });
          await deliver({ ...message, pending: true, failed: false });
        },

        markRead: async (reservationId, readerId) => {
          const unread = get().messages.some(
            (m) => m.reservationId === reservationId && m.senderId !== readerId && !m.readAt,
          );
          if (!unread) return;
          const now = new Date().toISOString();
          set({
            messages: get().messages.map((m) =>
              m.reservationId === reservationId && m.senderId !== readerId && !m.readAt
                ? { ...m, readAt: now }
                : m,
            ),
          });
          await messagesService.markRead(reservationId);
        },
      };
    },
    {
      name: storeKey('messages'),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        // Un mensaje a medio enviar al cerrar la app se muestra como fallido.
        messages: s.messages.map((m) => (m.pending ? { ...m, pending: false, failed: true } : m)),
      }),
    },
  ),
);
