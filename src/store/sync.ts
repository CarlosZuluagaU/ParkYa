import type { RealtimeChannel } from '@supabase/supabase-js';
import { AppState, type NativeEventSubscription } from 'react-native';

import { registerForPush } from '../lib/notifications';
import { db, freshChannel, isSupabaseConfigured } from '../lib/supabase';
import { messageFromRow, reservationFromRow, spaceFromRow } from '../services/mappers';
import type { AppUser } from '../types';
import { useFavoritesStore } from './useFavoritesStore';
import { useMessagesStore } from './useMessagesStore';
import { useReservationsStore } from './useReservationsStore';
import { useSpacesStore } from './useSpacesStore';
import { useVehiclesStore } from './useVehiclesStore';

let channel: RealtimeChannel | null = null;
let appState: NativeEventSubscription | null = null;

/** Carga todo lo que el usuario puede ver. Los fallos de red no tumban la app. */
export async function refreshAll(user: AppUser): Promise<void> {
  if (!isSupabaseConfigured) return;
  const jobs = [
    useSpacesStore.getState().load(),
    useReservationsStore.getState().load(),
    useMessagesStore.getState().load(),
  ];
  if (user.role === 'driver') {
    jobs.push(useVehiclesStore.getState().load(), useFavoritesStore.getState().load());
  }
  await Promise.allSettled(jobs);
}

/**
 * Tras iniciar sesion: carga los datos y se suscribe a los cambios en vivo,
 * para que el conductor vea la entrada/salida apenas el negocio escanea y el
 * negocio vea las reservas nuevas. El backend solo envia las filas que el
 * usuario puede leer (RLS).
 */
export function startSync(user: AppUser): Promise<void> {
  if (!isSupabaseConfigured) return Promise.resolve();
  // En fila: restaurar sesion e iniciar sesion pueden llegar casi juntos.
  const run = syncQueue.then(() => doStartSync(user));
  syncQueue = run.catch(() => undefined);
  return run;
}

let syncQueue: Promise<void> = Promise.resolve();

async function doStartSync(user: AppUser): Promise<void> {
  stopSync();

  const ch = await freshChannel('parkya-sync');
  channel = ch
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, (payload) => {
      if (payload.eventType === 'DELETE') return;
      useReservationsStore.getState().upsertReservation(reservationFromRow(payload.new));
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'spaces' }, (payload) => {
      if (payload.eventType === 'DELETE') {
        const id = (payload.old as { id?: string }).id;
        if (id) useSpacesStore.getState().removeSpace(id);
        return;
      }
      useSpacesStore.getState().upsertSpace(spaceFromRow(payload.new));
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
      if (payload.eventType === 'DELETE') return;
      useMessagesStore.getState().upsertMessage(messageFromRow(payload.new));
    })
    .subscribe();

  // En segundo plano se pierden eventos de tiempo real: al volver se recarga.
  appState = AppState.addEventListener('change', (state) => {
    if (state === 'active') void refreshAll(user);
  });

  // Para recibir los mensajes del chat con la app cerrada (no bloquea el login).
  void registerForPush();

  await refreshAll(user);
}

/** Al cerrar sesion: corta la suscripcion y borra los datos del usuario. */
export function stopSync(): void {
  appState?.remove();
  appState = null;
  if (channel) {
    void db().removeChannel(channel);
    channel = null;
  }
}

export function clearUserData(): void {
  if (!isSupabaseConfigured) return;
  useReservationsStore.setState({ reservations: [] });
  useVehiclesStore.setState({ vehicles: [] });
  useFavoritesStore.setState({ spaceIds: [] });
  useMessagesStore.setState({ messages: [] });
}
