import type { Reservation } from '../../types';

/**
 * res-1: sesion ACTIVA de driver-1 en space-1 (para probar ActiveSession).
 * res-2: reserva COMPLETADA de driver-1 en space-2 (historial -> Receipt).
 * res-3: reserva CONFIRMADA proxima de driver-1 en space-4.
 * res-4: PENDIENTE de otro conductor en space-2 (lista de Negocios owner-1).
 */
export const MOCK_RESERVATIONS: Reservation[] = [
  {
    id: 'res-1',
    spaceId: 'space-1',
    driverId: 'driver-1',
    vehicleId: 'veh-1',
    status: 'active',
    startTime: '2026-08-30T13:00:00.000Z',
    endTime: '2026-08-30T16:00:00.000Z',
    checkInTime: '2026-08-30T13:05:00.000Z',
    pricePerHourSnapshot: 4500,
    subtotal: 13500,
    fees: 1200,
    total: 14700,
    paymentMethod: 'card',
    createdAt: '2026-08-30T12:40:00.000Z',
  },
  {
    id: 'res-2',
    spaceId: 'space-2',
    driverId: 'driver-1',
    vehicleId: 'veh-1',
    status: 'completed',
    startTime: '2026-08-24T18:00:00.000Z',
    endTime: '2026-08-24T21:00:00.000Z',
    checkInTime: '2026-08-24T18:03:00.000Z',
    checkOutTime: '2026-08-24T20:41:00.000Z',
    durationMinutes: 158,
    pricePerHourSnapshot: 3800,
    subtotal: 10007,
    fees: 900,
    total: 10907,
    paymentMethod: 'wallet',
    createdAt: '2026-08-24T17:30:00.000Z',
  },
  {
    id: 'res-3',
    spaceId: 'space-4',
    driverId: 'driver-1',
    vehicleId: 'veh-2',
    status: 'confirmed',
    startTime: '2026-09-02T09:00:00.000Z',
    endTime: '2026-09-02T12:00:00.000Z',
    pricePerHourSnapshot: 2500,
    subtotal: 7500,
    fees: 700,
    total: 8200,
    paymentMethod: 'cash',
    createdAt: '2026-08-29T20:15:00.000Z',
  },
  {
    id: 'res-4',
    spaceId: 'space-2',
    driverId: 'driver-9',
    vehicleId: 'veh-ext-1',
    status: 'pending',
    startTime: '2026-08-31T14:00:00.000Z',
    endTime: '2026-08-31T17:00:00.000Z',
    pricePerHourSnapshot: 3800,
    subtotal: 11400,
    fees: 1000,
    total: 12400,
    paymentMethod: 'card',
    createdAt: '2026-08-30T11:05:00.000Z',
  },
];
