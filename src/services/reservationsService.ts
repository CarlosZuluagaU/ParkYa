import type { PaymentMethod, Reservation } from '../types';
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

export const reservationsService = {
  async list(): Promise<Reservation[]> {
    await delay();
    return clone(MOCK_RESERVATIONS);
  },

  async create(input: CreateReservationInput): Promise<Reservation> {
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
      pricePerHourSnapshot: input.pricePerHour,
      subtotal,
      fees,
      total: subtotal + fees,
      paymentMethod: input.paymentMethod,
      createdAt: new Date().toISOString(),
    };
  },

  async checkIn(id: string): Promise<{ id: string; checkInTime: string }> {
    await delay(200);
    return { id, checkInTime: new Date().toISOString() };
  },

  async checkOut(
    id: string,
    checkInTime: string,
    pricePerHour: number,
  ): Promise<{
    id: string;
    checkOutTime: string;
    durationMinutes: number;
    subtotal: number;
    fees: number;
    total: number;
  }> {
    await delay();
    const checkOutTime = new Date().toISOString();
    const durationMinutes = Math.max(
      1,
      Math.round((Date.now() - new Date(checkInTime).getTime()) / 60_000),
    );
    const subtotal = Math.round((pricePerHour / 60) * durationMinutes);
    const fees = Math.round(subtotal * FEE_RATE);
    return { id, checkOutTime, durationMinutes, subtotal, fees, total: subtotal + fees };
  },

  async cancel(id: string): Promise<{ id: string }> {
    await delay(200);
    return { id };
  },
};
