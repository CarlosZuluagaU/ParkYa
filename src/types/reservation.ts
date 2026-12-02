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
  /** Copias al momento de reservar, para que el negocio las vea (solo backend). */
  driverName?: string;
  vehiclePlate?: string;
  status: ReservationStatus;
  startTime: string; // ISO, hora planeada de entrada
  endTime?: string; // ISO, hora planeada de salida
  /** ISO. Si nadie registra la entrada antes, la reserva se vence y libera el cupo. */
  expiresAt?: string;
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

/** Minutos que tiene el conductor para llegar tras reservar (igual que el backend). */
export const ARRIVAL_GRACE_MINUTES = 15;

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
