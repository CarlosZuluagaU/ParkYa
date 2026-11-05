import { db, isSupabaseConfigured } from '../lib/supabase';
import type { PaymentMethod, Reservation } from '../types';
import { ARRIVAL_GRACE_MINUTES } from '../types';
import { reservationFromRow } from './mappers';
import { MOCK_RESERVATIONS } from './mock/reservations.mock';
import { clone, delay, makeId } from './mock/latency';

export interface CreateReservationInput {
  spaceId: string;
  driverId: string;
  vehicleId: string;
  startTime: string;
  endTime?: string;
  pricePerHour: number;
  paymentMethod: PaymentMethod;
}

const FEE_RATE = 0.09;

function hoursBetween(startIso: string, endIso?: string): number {
  if (!endIso) return 1;
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  return Math.max(1, ms / 3_600_000);
}

/** Llama una funcion de `supabase/schema.sql` que devuelve la reserva. */
async function rpc(fn: string, args: Record<string, unknown>): Promise<Reservation> {
  const { data, error } = await db().rpc(fn, args);
  if (error || !data) throw new Error(error?.message ?? 'No se pudo completar la operacion.');
  return reservationFromRow(data);
}

/**
 * Capa "API" de reservas. Las mutaciones devuelven los campos a mezclar en el
 * store: en backend es la fila completa (precios y tiempos los calcula el
 * servidor); en modo demo se calculan aca.
 */
export const reservationsService = {
  /** Reservas visibles para el usuario: las suyas o las de sus espacios. */
  async list(): Promise<Reservation[]> {
    if (!isSupabaseConfigured) {
      await delay();
      return clone(MOCK_RESERVATIONS);
    }
    const { data, error } = await db()
      .from('reservations')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(reservationFromRow);
  },

  async getById(id: string): Promise<Reservation | undefined> {
    if (!isSupabaseConfigured) return undefined;
    const { data } = await db().from('reservations').select('*').eq('id', id).maybeSingle();
    return data ? reservationFromRow(data) : undefined;
  },

  async create(input: CreateReservationInput): Promise<Reservation> {
    if (isSupabaseConfigured) {
      return rpc('create_reservation', {
        p_space_id: input.spaceId,
        p_vehicle_id: input.vehicleId,
        p_start_time: input.startTime,
        p_end_time: input.endTime ?? null,
        p_payment_method: input.paymentMethod,
      });
    }
    await delay();
    const hours = hoursBetween(input.startTime, input.endTime);
    const subtotal = Math.round(input.pricePerHour * hours);
    const fees = Math.round(subtotal * FEE_RATE);
    return {
      id: makeId('res'),
      spaceId: input.spaceId,
      driverId: input.driverId,
      vehicleId: input.vehicleId,
      status: 'confirmed',
      startTime: input.startTime,
      endTime: input.endTime,
      expiresAt: new Date(
        Math.max(new Date(input.startTime).getTime(), Date.now()) +
          ARRIVAL_GRACE_MINUTES * 60_000,
      ).toISOString(),
      pricePerHourSnapshot: input.pricePerHour,
      subtotal,
      fees,
      total: subtotal + fees,
      paymentMethod: input.paymentMethod,
      createdAt: new Date().toISOString(),
    };
  },

  async confirm(current: Reservation): Promise<Partial<Reservation>> {
    if (isSupabaseConfigured) return rpc('confirm_reservation', { p_id: current.id });
    return { status: 'confirmed' };
  },

  async checkIn(current: Reservation): Promise<Partial<Reservation>> {
    if (isSupabaseConfigured) return rpc('check_in_reservation', { p_id: current.id });
    await delay(200);
    return { status: 'active', checkInTime: new Date().toISOString() };
  },

  async checkOut(current: Reservation): Promise<Partial<Reservation>> {
    if (isSupabaseConfigured) return rpc('check_out_reservation', { p_id: current.id });
    await delay();
    const checkInTime = current.checkInTime ?? new Date().toISOString();
    const durationMinutes = Math.max(
      1,
      Math.round((Date.now() - new Date(checkInTime).getTime()) / 60_000),
    );
    const subtotal = Math.round((current.pricePerHourSnapshot / 60) * durationMinutes);
    const fees = Math.round(subtotal * FEE_RATE);
    return {
      status: 'completed',
      checkOutTime: new Date().toISOString(),
      durationMinutes,
      subtotal,
      fees,
      total: subtotal + fees,
    };
  },

  async cancel(current: Reservation): Promise<Partial<Reservation>> {
    if (isSupabaseConfigured) return rpc('cancel_reservation', { p_id: current.id });
    await delay(200);
    return { status: 'cancelled' };
  },

  async extend(current: Reservation, hours: number): Promise<Partial<Reservation>> {
    if (isSupabaseConfigured) {
      return rpc('extend_reservation', { p_id: current.id, p_hours: hours });
    }
    const base = current.endTime ? new Date(current.endTime) : new Date();
    return { endTime: new Date(base.getTime() + hours * 3_600_000).toISOString() };
  },
};
