import { useCallback, useEffect } from 'react';
import * as Location from 'expo-location';

import { useLocationStore } from '../store/useLocationStore';

/**
 * Envuelve expo-location y vuelca el resultado en `useLocationStore`.
 * `request()` pide permiso y una lectura puntual.
 */
export function useLocation(autoRequest = false) {
  const { coords, permission, loading, setCoords, setPermission, setLoading } =
    useLocationStore();

  const request = useCallback(async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermission('denied');
        return;
      }
      setPermission('granted');
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch {
      setPermission('denied');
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
