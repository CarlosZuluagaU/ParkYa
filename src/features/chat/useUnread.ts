import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { countUnread, useMessagesStore, useReservationsStore } from '../../store';
import { useCurrentOwner } from '../business/useCurrentOwner';
import { useCurrentDriver } from '../driver/useCurrentDriver';

/** Sin leer en una conversacion, para quien es `myId`. */
export function useUnreadInReservation(reservationId: string, myId: string): number {
  return useMessagesStore((s) =>
    countUnread(s.messages, myId, new Set([reservationId])),
  );
}

/** Sin leer en todas las reservas del conductor (badge de la tab Actividad). */
export function useDriverUnreadTotal(): number {
  const driver = useCurrentDriver();
  const ids = useReservationsStore(
    useShallow((s) => s.reservations.filter((r) => r.driverId === driver.id).map((r) => r.id)),
  );
  const set = useMemo(() => new Set(ids), [ids]);
  return useMessagesStore((s) => countUnread(s.messages, driver.id, set));
}

/** Sin leer en las reservas de los espacios del negocio (badge de la tab Reservas). */
export function useOwnerUnreadTotal(): number {
  const owner = useCurrentOwner();
  const ids = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds).map((r) => r.id)),
  );
  const set = useMemo(() => new Set(ids), [ids]);
  return useMessagesStore((s) => countUnread(s.messages, owner.id, set));
}
