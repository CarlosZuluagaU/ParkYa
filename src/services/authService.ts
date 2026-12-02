import { db, isSupabaseConfigured } from '../lib/supabase';
import type { AppUser, UserRole } from '../types';
import { userFromProfile } from './mappers';
import { clone, delay } from './mock/latency';
import { MOCK_CREDENTIALS, MOCK_DRIVER, MOCK_USERS } from './mock/users.mock';

export interface RegisterInput {
  role: UserRole;
  fullName: string;
  email: string;
  password: string;
  businessName?: string;
}

const ROLE_MISMATCH: Record<UserRole, string> = {
  driver: 'Esta cuenta es de un negocio. Entra por "Tengo un negocio".',
  owner: 'Esta cuenta es de conductor. Entra por "Buscar parqueo".',
};

/** Traduce los errores mas comunes de Supabase Auth. */
function authError(message: string): Error {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return new Error('Correo o contrasena incorrectos.');
  if (m.includes('already registered')) return new Error('Ya existe una cuenta con este correo.');
  if (m.includes('email not confirmed')) {
    return new Error('Confirma tu correo antes de iniciar sesion.');
  }
  if (m.includes('password should be')) {
    return new Error('La contrasena debe tener al menos 6 caracteres.');
  }
  if (m.includes('network')) return new Error('Sin conexion. Intenta de nuevo.');
  return new Error(message);
}

async function fetchProfile(userId: string): Promise<AppUser> {
  const { data, error } = await db().from('profiles').select('*').eq('id', userId).single();
  if (error || !data) throw new Error('No se encontro el perfil de esta cuenta.');
  return userFromProfile(data);
}

export const authService = {
  /** Inicia sesion y exige que la cuenta sea del rol por el que se entro. */
  async login(email: string, password: string, role: UserRole): Promise<AppUser> {
    if (!isSupabaseConfigured) {
      await delay(500);
      const entry = MOCK_CREDENTIALS[email.trim().toLowerCase()];
      if (!entry || entry.password !== password) {
        throw new Error('Correo o contrasena incorrectos.');
      }
      const user = MOCK_USERS.find((u) => u.id === entry.userId);
      if (!user) throw new Error('Usuario no encontrado.');
      return clone(user);
    }

    const { data, error } = await db().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.user) throw authError(error?.message ?? 'No se pudo iniciar sesion.');

    const user = await fetchProfile(data.user.id);
    if (user.role !== role) {
      await db().auth.signOut();
      // El mensaje depende de por donde se intento entrar (`role`), no del rol real.
      throw new Error(ROLE_MISMATCH[role]);
    }
    return user;
  },

  /**
   * Crea la cuenta. Devuelve `null` si el proyecto exige confirmar el correo:
   * la cuenta existe pero aun no hay sesion.
   */
  async register(input: RegisterInput): Promise<AppUser | null> {
    if (!isSupabaseConfigured) {
      throw new Error('El registro necesita el backend configurado.');
    }
    const { data, error } = await db().auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        data: {
          role: input.role,
          full_name: input.fullName.trim(),
          business_name: input.businessName?.trim() ?? '',
        },
      },
    });
    if (error) throw authError(error.message);
    // Supabase no devuelve error si el correo ya existe y hay confirmacion
    // activa: responde con un usuario sin identidades.
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('Ya existe una cuenta con este correo.');
    }
    if (!data.session || !data.user) return null;
    return fetchProfile(data.user.id);
  },

  /** Usuario de la sesion guardada en el dispositivo, si sigue vigente. */
  async restore(): Promise<AppUser | null> {
    if (!isSupabaseConfigured) return null;
    const { data } = await db().auth.getSession();
    if (!data.session) return null;
    try {
      return await fetchProfile(data.session.user.id);
    } catch {
      return null;
    }
  },

  /** Entrada rapida del Conductor (solo modo demo, sin backend). */
  async enterAsDriver(): Promise<AppUser> {
    await delay(200);
    return clone(MOCK_DRIVER);
  },

  async logout(): Promise<void> {
    if (!isSupabaseConfigured) {
      await delay(150);
      return;
    }
    await db().auth.signOut();
  },
};
