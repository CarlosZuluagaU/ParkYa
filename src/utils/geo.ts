import { Linking, Platform } from 'react-native';

import type { Coordinates, MapRegion } from '../types';

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Distancia en km entre dos coordenadas (formula de Haversine). */
export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Texto corto de distancia: "450 m" / "2.3 km". */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/** Region de mapa que encuadra un set de puntos (+ padding). */
export function regionForCoordinates(
  points: Coordinates[],
  paddingFactor = 1.4,
): MapRegion {
  if (points.length === 0) {
    return { latitude: 6.2098, longitude: -75.5709, latitudeDelta: 0.05, longitudeDelta: 0.05 };
  }
  const lats = points.map((p) => p.latitude);
  const lons = points.map((p) => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * paddingFactor, 0.01),
    longitudeDelta: Math.max((maxLon - minLon) * paddingFactor, 0.01),
  };
}

/** Abre la app de mapas nativa (Apple Maps / Google Maps) con ruta hasta `point`. */
export function openDirections(point: Coordinates): void {
  const destination = `${point.latitude},${point.longitude}`;
  const web = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  const url = Platform.select({
    ios: `maps://?daddr=${destination}&dirflg=d`,
    android: `google.navigation:q=${destination}`,
    default: web,
  });
  // Sin app de mapas instalada (p. ej. emulador) se cae al navegador.
  Linking.openURL(url)
    .catch(() => Linking.openURL(web))
    .catch(() => {});
}
