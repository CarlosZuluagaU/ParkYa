import { useAuthStore } from '../../store';
import { MOCK_OWNER } from '../../services/mock/users.mock';
import type { OwnerProfile } from '../../types';
import { isOwner } from '../../types';

/**
 * Owner activo. Si aun no hay login (p. ej. se entro directo a un tab en dev),
 * cae al owner de demo para que las pantallas rendericen.
 */
export function useCurrentOwner(): OwnerProfile {
  const user = useAuthStore((s) => s.user);
  return isOwner(user) ? user : MOCK_OWNER;
}
