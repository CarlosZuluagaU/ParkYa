import { useMemo } from 'react';

import { useAuthStore, useSpacesStore } from '../../store';
import { MOCK_OWNER } from '../../services/mock/users.mock';
import type { OwnerProfile } from '../../types';
import { isOwner } from '../../types';

/**
 * Owner activo. Si aun no hay login (p. ej. se entro directo a un tab en dev),
 * cae al owner de demo para que las pantallas rendericen. `spaceIds` se
 * deriva de los espacios cargados, asi incluye los recien creados.
 */
export function useCurrentOwner(): OwnerProfile {
  const user = useAuthStore((s) => s.user);
  const spaces = useSpacesStore((s) => s.spaces);
  const owner = isOwner(user) ? user : MOCK_OWNER;

  return useMemo(
    () => ({
      ...owner,
      spaceIds: spaces.filter((s) => s.ownerId === owner.id).map((s) => s.id),
    }),
    [owner, spaces],
  );
}
