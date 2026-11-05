import 'expo-sqlite/localStorage/install';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

/**
 * `false` mientras no exista `.env` con las llaves de Supabase: en ese caso
 * la app sigue funcionando con los datos mock locales (modo demo).
 */
export const isSupabaseConfigured = url.length > 0 && publishableKey.length > 0;

const client: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        storage: localStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

if (client) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      void client.auth.startAutoRefresh();
    } else {
      void client.auth.stopAutoRefresh();
    }
  });
}

/** Cliente de Supabase. Solo llamar detras de `isSupabaseConfigured`. */
export function db(): SupabaseClient {
  if (!client) throw new Error('Supabase no esta configurado.');
  return client;
}

/** Nombre de la llave de persistencia: separa el cache demo del remoto. */
export function storeKey(name: string): string {
  return isSupabaseConfigured ? `parkya.remote.${name}` : `parkya.${name}`;
}

/** UUID v4 para ids creados en el cliente (no se usa como secreto). */
export function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
