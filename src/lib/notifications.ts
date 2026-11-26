import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import type * as NotificationsModule from 'expo-notifications';

import { db, isSupabaseConfigured } from './supabase';
import type { UserRole } from '../types';

/**
 * Push del chat. En Expo Go para Android (SDK 53+) no hay push remoto: ahi
 * todo esto queda apagado y la app sigue funcionando igual. Se activa en un
 * development build o en un APK propio (ver `supabase/README.md`).
 */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
export const isPushAvailable =
  isSupabaseConfigured && !isExpoGo && (Platform.OS === 'android' || Platform.OS === 'ios');

/** Canal de Android (el backend lo pide en `channelId`, ver `push.sql`). */
export const CHAT_CHANNEL_ID = 'chat';

/** Datos que el backend manda en cada push del chat. */
export interface ChatPushData {
  type: 'chat';
  reservationId: string;
  as: UserRole;
}

export function parseChatPush(data: unknown): ChatPushData | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (d.type !== 'chat' || typeof d.reservationId !== 'string') return null;
  if (d.as !== 'driver' && d.as !== 'owner') return null;
  return { type: 'chat', reservationId: d.reservationId, as: d.as };
}

/** Con la app abierta: no avisar del chat que la persona ya esta mirando. */
export function shouldPresentInForeground(data: unknown, activeChat: string | null): boolean {
  const push = parseChatPush(data);
  return !push || push.reservationId !== activeChat;
}

// El modulo se carga solo donde hay push: en Expo Go Android avisa al importarse.
let mod: typeof NotificationsModule | null = null;
function notifications(): typeof NotificationsModule | null {
  if (!isPushAvailable) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  mod ??= require('expo-notifications') as typeof NotificationsModule;
  return mod;
}

let activeChat: string | null = null;
/** ChatScreen avisa que conversacion esta en pantalla (o `null` al salir). */
export function setActiveChat(reservationId: string | null): void {
  activeChat = reservationId;
}

let currentToken: string | null = null;

/** Una vez al arrancar: como mostrar los push con la app en primer plano. */
export function configureNotifications(): void {
  const N = notifications();
  if (!N) return;
  N.setNotificationHandler({
    handleNotification: async (notification) => {
      const show = shouldPresentInForeground(notification.request.content.data, activeChat);
      return {
        shouldShowBanner: show,
        shouldShowList: show,
        shouldPlaySound: show,
        shouldSetBadge: false,
      };
    },
  });
}

/**
 * Tras iniciar sesion: pide permiso, obtiene el token de Expo y lo guarda en
 * el backend para recibir los mensajes con la app cerrada. Nunca lanza.
 */
export async function registerForPush(): Promise<void> {
  const N = notifications();
  if (!N) return;
  try {
    if (Platform.OS === 'android') {
      // Debe existir antes de pedir permiso y de pedir el token (Android 13+).
      await N.setNotificationChannelAsync(CHAT_CHANNEL_ID, {
        name: 'Mensajes del chat',
        importance: N.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2BA84A',
      });
    }
    let { status } = await N.getPermissionsAsync();
    if (status !== 'granted') {
      ({ status } = await N.requestPermissionsAsync());
    }
    if (status !== 'granted') return;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
      console.warn('[push] Falta el projectId de EAS: ejecuta `eas init`.');
      return;
    }
    const { data: token } = await N.getExpoPushTokenAsync({ projectId });
    const { error } = await db().rpc('register_push_token', {
      p_token: token,
      p_platform: Platform.OS,
    });
    if (error) throw new Error(error.message);
    currentToken = token;
  } catch (e) {
    console.warn('[push] No se pudo registrar el dispositivo:', (e as Error).message);
  }
}

/** Antes de cerrar sesion: este telefono deja de recibir los push de la cuenta. */
export async function unregisterFromPush(): Promise<void> {
  if (!currentToken) return;
  const token = currentToken;
  currentToken = null;
  try {
    await db().rpc('unregister_push_token', { p_token: token });
  } catch {
    // Sin red: el token se reasigna solo cuando otra cuenta entre en este telefono.
  }
}

/**
 * Llama `onOpen` cuando la persona toca un push del chat, incluido el que abrio
 * la app estando cerrada. Devuelve la funcion para dejar de escuchar.
 */
export function listenToChatPushTaps(onOpen: (push: ChatPushData) => void): () => void {
  const N = notifications();
  if (!N) return () => undefined;

  const handle = (response: NotificationsModule.NotificationResponse | null) => {
    if (!response || response.actionIdentifier !== N.DEFAULT_ACTION_IDENTIFIER) return;
    const push = parseChatPush(response.notification.request.content.data);
    if (push) onOpen(push);
  };

  handle(N.getLastNotificationResponse());
  N.clearLastNotificationResponse();
  const sub = N.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
