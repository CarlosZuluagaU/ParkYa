import type { AppUser, ChatMessage, Reservation, Space, Vehicle } from '../types';
import { EMPTY_AMENITIES } from '../types';

// Filas tal como llegan de Supabase (snake_case). Se tipan laxas a proposito:
// la forma real la define `supabase/schema.sql`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

const opt = <T>(value: T | null | undefined): T | undefined => value ?? undefined;

export function spaceFromRow(r: Row): Space {
  return {
    id: r.id,
    ownerId: r.owner_id,
    name: r.name,
    description: opt(r.description),
    address: r.address,
    coordinates: { latitude: r.latitude, longitude: r.longitude },
    type: r.type,
    status: r.status,
    pricePerHour: r.price_per_hour,
    pricePerDay: opt(r.price_per_day),
    totalSlots: r.total_slots,
    availableSlots: r.available_slots,
    amenities: { ...EMPTY_AMENITIES, ...(r.amenities ?? {}) },
    photos: r.photos ?? [],
    rating: r.rating == null ? undefined : Number(r.rating),
    reviewsCount: opt(r.reviews_count),
    schedule: r.schedule,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** Solo incluye las columnas presentes en `patch`, para updates parciales. */
export function spaceToRow(patch: Partial<Space>): Row {
  const row: Row = {};
  if (patch.ownerId !== undefined) row.owner_id = patch.ownerId;
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.address !== undefined) row.address = patch.address;
  if (patch.coordinates !== undefined) {
    row.latitude = patch.coordinates.latitude;
    row.longitude = patch.coordinates.longitude;
  }
  if (patch.type !== undefined) row.type = patch.type;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.pricePerHour !== undefined) row.price_per_hour = patch.pricePerHour;
  if (patch.pricePerDay !== undefined) row.price_per_day = patch.pricePerDay;
  if (patch.totalSlots !== undefined) row.total_slots = patch.totalSlots;
  if (patch.availableSlots !== undefined) row.available_slots = patch.availableSlots;
  if (patch.amenities !== undefined) row.amenities = patch.amenities;
  if (patch.photos !== undefined) row.photos = patch.photos;
  if (patch.schedule !== undefined) row.schedule = patch.schedule;
  return row;
}

export function reservationFromRow(r: Row): Reservation {
  return {
    id: r.id,
    spaceId: r.space_id,
    driverId: r.driver_id,
    vehicleId: r.vehicle_id ?? '',
    driverName: opt(r.driver_name),
    vehiclePlate: opt(r.vehicle_plate),
    status: r.status,
    startTime: r.start_time,
    endTime: opt(r.end_time),
    expiresAt: opt(r.expires_at),
    checkInTime: opt(r.check_in_time),
    checkOutTime: opt(r.check_out_time),
    durationMinutes: opt(r.duration_minutes),
    pricePerHourSnapshot: r.price_per_hour_snapshot,
    subtotal: r.subtotal,
    fees: r.fees,
    total: r.total,
    paymentMethod: r.payment_method,
    createdAt: r.created_at,
  };
}

export function vehicleFromRow(r: Row): Vehicle {
  return {
    id: r.id,
    ownerId: r.owner_id,
    plate: r.plate,
    type: r.type,
    brand: opt(r.brand),
    model: opt(r.model),
    color: opt(r.color),
    isDefault: r.is_default,
  };
}

export function vehicleToRow(v: Vehicle): Row {
  return {
    id: v.id,
    owner_id: v.ownerId,
    plate: v.plate,
    type: v.type,
    brand: v.brand ?? null,
    model: v.model ?? null,
    color: v.color ?? null,
    is_default: v.isDefault,
  };
}

export function userFromProfile(r: Row): AppUser {
  const base = {
    id: r.id as string,
    fullName: r.full_name as string,
    email: r.email as string,
    phone: opt<string>(r.phone),
    avatarUrl: opt<string>(r.avatar_url),
    createdAt: r.created_at as string,
  };
  // Los ids relacionados no viajan en el perfil: se derivan de los stores
  // (ver `useCurrentOwner`, `useVehiclesStore`, `useFavoritesStore`).
  if (r.role === 'owner') {
    return {
      ...base,
      role: 'owner',
      businessName: r.business_name ?? base.fullName,
      spaceIds: [],
    };
  }
  return { ...base, role: 'driver', vehicleIds: [], favoriteSpaceIds: [] };
}

export function messageFromRow(r: Row): ChatMessage {
  return {
    id: r.id,
    reservationId: r.reservation_id,
    senderId: r.sender_id,
    body: r.body,
    createdAt: r.created_at,
    readAt: opt(r.read_at),
  };
}
