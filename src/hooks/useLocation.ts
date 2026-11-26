import { useCallback, useEffect } from 'react';
import * as Location from 'expo-location';

import { useLocationStore } from '../store/useLocationStore';
import type { Coordinates } from '../types';

const FRESH_TIMEOUT_MS = 12000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
}

/**
 * Envuelve expo-location y vuelca el resultado en `useLocationStore`.
 * `request()` pide permiso y una lectura puntual; devuelve las coordenadas
 * obtenidas o `null` si no hubo permiso o no se pudo leer el GPS.
 *
 * Un fallo al leer el GPS (sin senal, emulador sin fix, timeout) NO se trata
 * como permiso denegado: el permiso sigue `granted` y se conserva la ultima
 * ubicacion conocida.
 */
export function useLocation(autoRequest = false) {
  const { coords, permission, loading, setCoords, setPermission, setLoading } =
    useLocationStore();

  const request = useCallback(async (): Promise<Coordinates | null> => {
    setLoading(true);
    try {
      let status: Location.PermissionStatus;
      try {
        ({ status } = await Location.requestForegroundPermissionsAsync());
      } catch {
        setPermission('denied');
        return null;
      }
      if (status !== 'granted') {
        setPermission('denied');
        return null;
      }
      setPermission('granted');

      let found: Coordinates | null = null;

      // 1) Ultima posicion conocida: instantanea, sirve mientras llega la fresca.
      try {
        const last = await Location.getLastKnownPositionAsync({ maxAge: 5 * 60 * 1000 });
        if (last) {
          found = { latitude: last.coords.latitude, longitude: last.coords.longitude };
          setCoords(found);
        }
      } catch {}

      // 2) Lectura fresca, con limite de tiempo para no dejar la UI colgada.
      try {
        const pos = await withTimeout(
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
          FRESH_TIMEOUT_MS,
        );
        if (pos) {
          found = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          setCoords(found);
        }
      } catch {}

      return found ?? useLocationStore.getState().coords;
    } finally {
      setLoading(false);
    }
  }, [setCoords, setLoading, setPermission]);

  useEffect(() => {
    if (autoRequest && permission === 'undetermined') {
      void request();
    }
  }, [autoRequest, permission, request]);

  return { coords, permission, loading, request };
}
