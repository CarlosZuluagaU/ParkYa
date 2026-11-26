import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isSupabaseConfigured, storeKey } from '../lib/supabase';
import { authService, type RegisterInput } from '../services/authService';
import type { AppUser, UserRole } from '../types';
import { unregisterFromPush } from '../lib/notifications';
import { clearUserData, startSync, stopSync } from './sync';

interface AuthStore {
  user: AppUser | null;
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  /** `false` hasta saber si habia una sesion guardada en el dispositivo. */
  ready: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  loginOwner: (email: string, password: string) => Promise<void>;
  /** Devuelve `false` si la cuenta quedo creada pero falta confirmar el correo. */
  register: (input: RegisterInput) => Promise<boolean>;
  /** Entrada rapida del Conductor, solo en modo demo (sin backend). */
  enterAsDriver: () => Promise<void>;
  /** Recupera la sesion al abrir la app. */
  restore: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      status: 'idle',
      error: null,
      ready: false,

      login: async (email, password, role) => {
        set({ status: 'loading', error: null });
        try {
          const user = await authService.login(email, password, role);
          set({ user, status: 'idle' });
          await startSync(user);
        } catch (e) {
          set({ status: 'error', error: (e as Error).message });
          throw e;
        }
      },

      loginOwner: (email, password) => get().login(email, password, 'owner'),

      register: async (input) => {
        set({ status: 'loading', error: null });
        try {
          const user = await authService.register(input);
          set({ user, status: 'idle' });
          if (user) await startSync(user);
          return user !== null;
        } catch (e) {
          set({ status: 'error', error: (e as Error).message });
          throw e;
        }
      },

      enterAsDriver: async () => {
        set({ status: 'loading', error: null });
        const user = await authService.enterAsDriver();
        set({ user, status: 'idle' });
      },

      restore: async () => {
        if (!isSupabaseConfigured) {
          set({ ready: true });
          return;
        }
        const user = await authService.restore();
        if (!user) clearUserData();
        set({ user, ready: true });
        if (user) void startSync(user);
      },

      logout: async () => {
        // Con la sesion aun abierta: el backend exige estar autenticado.
        await unregisterFromPush();
        stopSync();
        await authService.logout();
        clearUserData();
        set({ user: null, status: 'idle', error: null });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: storeKey('auth'),
      storage: createJSONStorage(() => AsyncStorage),
      // Con backend la sesion de Supabase es la fuente de verdad (ver `restore`).
      partialize: (s) => ({ user: isSupabaseConfigured ? null : s.user }),
    },
  ),
);
