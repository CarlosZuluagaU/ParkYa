export type VehicleType = 'car' | 'motorcycle' | 'suv' | 'van';

export interface Vehicle {
  id: string;
  ownerId: string; // id del Conductor dueno del vehiculo
  plate: string;
  type: VehicleType;
  brand?: string;
  model?: string;
  color?: string;
  isDefault: boolean;
}

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  car: 'Carro',
  motorcycle: 'Moto',
  suv: 'Camioneta',
  van: 'Van',
};

/** Nombre de icono de @expo/vector-icons/MaterialCommunityIcons por tipo. */
export const VEHICLE_TYPE_ICONS: Record<VehicleType, string> = {
  car: 'car',
  motorcycle: 'motorbike',
  suv: 'car-estate',
  van: 'van-passenger',
};
