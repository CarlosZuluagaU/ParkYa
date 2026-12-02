export * from './space';
export * from './reservation';
export * from './vehicle';
export * from './user';
export * from './message';

/** Filtros de busqueda de espacios (lado Conductor). */
export interface SearchFilters {
  radiusKm: number;
  maxPricePerHour: number | null;
  types: import('./space').SpaceType[];
  amenities: Array<keyof import('./space').SpaceAmenities>;
  onlyAvailable: boolean;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}
