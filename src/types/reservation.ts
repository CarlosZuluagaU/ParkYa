export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'expired';

export type PaymentMethod = 'card' | 'cash' | 'wallet';

export interface Reservation {
  id: string;
  spaceId: string;
  driverId: string;
  vehicleId: string;
  status: ReservationStatus;
  startTime: string; // ISO, hora planeada de entrada
  endTime?: string; // ISO, hora planeada de salida
  checkInTime?: string; // ISO, entrada real
  checkOutTime?: string; // ISO, salida real
  durationMinutes?: number;
  pricePerHourSnapshot: number; // COP al momento de reservar
  subtotal: number;
  fees: number;
  total: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  active: 'En curso',
  completed: 'Completada',
  cancelled: 'Cancelada',
  expired: 'Expirada',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  card: 'Tarjeta',
  cash: 'Efectivo',
  wallet: 'Billetera ParkYa',
};

/** Estados que cuentan como "en curso / proxima" para el conductor. */
export const OPEN_RESERVATION_STATUSES: ReservationStatus[] = [
  'pending',
  'confirmed',
  'active',
];
