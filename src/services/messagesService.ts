import { db, isSupabaseConfigured } from '../lib/supabase';
import type { ChatMessage } from '../types';
import { messageFromRow } from './mappers';
import { MOCK_MESSAGES } from './mock/messages.mock';
import { clone, delay } from './mock/latency';

/** Mensajes que se traen al iniciar sesion (los mas recientes). */
const LIST_LIMIT = 500;

/**
 * Capa "API" del chat. Con backend, RLS limita los mensajes a las reservas en
 * las que participa el usuario; en modo demo todo vive en el store local.
 */
export const messagesService = {
  async list(): Promise<ChatMessage[]> {
    if (!isSupabaseConfigured) {
      await delay();
      return clone(MOCK_MESSAGES);
    }
    const { data, error } = await db()
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(LIST_LIMIT);
    if (error) throw new Error(error.message);
    return (data ?? []).map(messageFromRow).reverse();
  },

  /** Mensajes de una sola conversacion (respaldo por si se pierde un evento en vivo). */
  async listConversation(reservationId: string): Promise<ChatMessage[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await db()
      .from('messages')
      .select('*')
      .eq('reservation_id', reservationId)
      .order('created_at', { ascending: true })
      .limit(LIST_LIMIT);
    if (error) throw new Error(error.message);
    return (data ?? []).map(messageFromRow);
  },

  /** Envia el mensaje con el id creado en el cliente y devuelve la fila guardada. */
  async send(message: Pick<ChatMessage, 'id' | 'reservationId' | 'body'>): Promise<ChatMessage> {
    if (!isSupabaseConfigured) {
      await delay(150);
      return { ...message, senderId: '', createdAt: new Date().toISOString() };
    }
    const { data, error } = await db()
      .from('messages')
      .insert({ id: message.id, reservation_id: message.reservationId, body: message.body })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'No se pudo enviar el mensaje.');
    return messageFromRow(data);
  },

  /** Marca como leidos los mensajes recibidos en la conversacion. */
  async markRead(reservationId: string): Promise<void> {
    if (!isSupabaseConfigured) return;
    const { error } = await db().rpc('mark_messages_read', { p_reservation_id: reservationId });
    if (error) throw new Error(error.message);
  },
};
