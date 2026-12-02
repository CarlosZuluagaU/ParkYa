import type { Reservation } from './reservation';
import { OPEN_RESERVATION_STATUSES } from './reservation';

/** Mensaje del chat de una reserva (conductor <-> dueno del espacio). */
export interface ChatMessage {
  id: string;
  reservationId: string;
  senderId: string;
  body: string;
  createdAt: string; // ISO
  /** ISO. Cuando el destinatario abrio la conversacion. */
  readAt?: string;
  /** Solo en el cliente: enviado pero aun sin confirmar, o fallido. */
  pending?: boolean;
  failed?: boolean;
}

/** Largo maximo de un mensaje (igual que el check de `supabase/chat.sql`). */
export const MESSAGE_MAX_LENGTH = 1000;

/** Horas tras la salida en las que aun se puede escribir. */
export const CHAT_AFTER_CHECKOUT_HOURS = 24;

/**
 * Se puede escribir mientras la reserva esta abierta y poco despues de la
 * salida. Igual que `is_reservation_chat_open` en `supabase/chat.sql`.
 */
export function canChat(
  reservation: Pick<Reservation, 'status' | 'checkOutTime'>,
  now: number = Date.now(),
): boolean {
  if (OPEN_RESERVATION_STATUSES.includes(reservation.status)) return true;
  if (reservation.status !== 'completed' || !reservation.checkOutTime) return false;
  const since = now - new Date(reservation.checkOutTime).getTime();
  return since < CHAT_AFTER_CHECKOUT_HOURS * 3_600_000;
}
