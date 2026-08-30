import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { authService } from '../services/authService';
import type { AppUser } from '../types';

interface AuthStore {
  user: AppUser | null;
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  loginOwner: (email: string, password: string) => Promise<void>;
  enterAsDriver: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      status: 'idle',
      error: null,

      loginOwner: async (email, password) => {
        set({ status: 'loading', error: null });
        try {
          const user = await authService.loginOwner(email, password);
          set({ user, status: 'idle' });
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

      logout: async () => {
        await authService.logout();
        set({ user: null, status: 'idle', error: null });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'parkya.auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ user: s.user }),
    },
  ),
);
