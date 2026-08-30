export type SpaceType = 'covered' | 'uncovered' | 'street' | 'garage';
export type SpaceStatus = 'available' | 'occupied' | 'reserved' | 'disabled';

export interface SpaceAmenities {
  covered: boolean;
  security247: boolean;
  cctv: boolean;
  evCharger: boolean;
  carWash: boolean;
  disabledAccess: boolean;
}

export interface SpaceSchedule {
  open: string; // "HH:mm"
  close: string; // "HH:mm"
  is24h: boolean;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Space {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  address: string;
  coordinates: Coordinates;
  type: SpaceType;
  status: SpaceStatus;
  pricePerHour: number; // COP
  pricePerDay?: number;
  totalSlots: number;
  availableSlots: number;
  amenities: SpaceAmenities;
  photos: string[];
  rating?: number;
  reviewsCount?: number;
  schedule: SpaceSchedule;
  createdAt: string;
  updatedAt: string;
}

export const EMPTY_AMENITIES: SpaceAmenities = {
  covered: false,
  security247: false,
  cctv: false,
  evCharger: false,
  carWash: false,
  disabledAccess: false,
};

export const SPACE_TYPE_LABELS: Record<SpaceType, string> = {
  covered: 'Cubierto',
  uncovered: 'Descubierto',
  street: 'En via',
  garage: 'Garaje',
};

export const AMENITY_LABELS: Record<keyof SpaceAmenities, string> = {
  covered: 'Techado',
  security247: 'Vigilancia 24/7',
  cctv: 'Camaras CCTV',
  evCharger: 'Cargador electrico',
  carWash: 'Lavado de autos',
  disabledAccess: 'Acceso movilidad reducida',
};
