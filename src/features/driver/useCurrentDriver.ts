import { useAuthStore } from '../../store';
import { MOCK_DRIVER } from '../../services/mock/users.mock';
import type { DriverProfile } from '../../types';
import { isDriver } from '../../types';

/**
 * Conductor activo. Si aun no hay login (se entro directo desde Welcome),
 * cae al conductor de demo para que las pantallas rendericen.
 */
export function useCurrentDriver(): DriverProfile {
  const user = useAuthStore((s) => s.user);
  return isDriver(user) ? user : MOCK_DRIVER;
}
