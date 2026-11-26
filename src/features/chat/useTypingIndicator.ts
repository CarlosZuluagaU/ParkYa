import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';

import { db, freshChannel, isSupabaseConfigured } from '../../lib/supabase';
import { useMessagesStore } from '../../store';

/** Cada cuanto se avisa como maximo que se esta escribiendo. */
const SEND_EVERY_MS = 2000;
/** Cuanto dura el "escribiendo..." sin un aviso nuevo. */
const SHOW_FOR_MS = 3500;

/**
 * "Escribiendo..." en vivo. Con backend viaja por Broadcast de Supabase
 * Realtime (no se guarda en la base y solo lleva el id de quien escribe); en
 * demo lo prende la respuesta simulada del store.
 */
export function useTypingIndicator(reservationId: string, myId: string) {
  const [remoteTyping, setRemoteTyping] = useState(false);
  const demoTyping = useMessagesStore((s) => s.demoTyping[reservationId] ?? false);
  const channel = useRef<RealtimeChannel | null>(null);
  const lastSent = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let cancelled = false;
    let ch: RealtimeChannel | null = null;
    // Al salir y volver a entrar rapido, el canal anterior puede seguir cerrandose.
    void freshChannel(`chat-typing-${reservationId}`, {
      config: { broadcast: { self: false } },
    }).then((fresh) => {
      if (cancelled) return;
      ch = fresh
        .on('broadcast', { event: 'typing' }, ({ payload }) => {
          if ((payload as { userId?: string })?.userId === myId) return;
          setRemoteTyping(true);
          if (hideTimer.current) clearTimeout(hideTimer.current);
          hideTimer.current = setTimeout(() => setRemoteTyping(false), SHOW_FOR_MS);
        })
        .on('broadcast', { event: 'stop' }, () => setRemoteTyping(false))
        .subscribe();
      channel.current = ch;
    });
    return () => {
      cancelled = true;
      if (hideTimer.current) clearTimeout(hideTimer.current);
      channel.current = null;
      if (ch) void db().removeChannel(ch);
    };
  }, [reservationId, myId]);

  const notifyTyping = useCallback(() => {
    const now = Date.now();
    if (!channel.current || now - lastSent.current < SEND_EVERY_MS) return;
    lastSent.current = now;
    void channel.current.send({ type: 'broadcast', event: 'typing', payload: { userId: myId } });
  }, [myId]);

  /** Al enviar: el otro lado deja de ver "escribiendo..." sin esperar. */
  const notifyStopped = useCallback(() => {
    lastSent.current = 0;
    void channel.current?.send({ type: 'broadcast', event: 'stop', payload: { userId: myId } });
  }, [myId]);

  return { peerTyping: remoteTyping || demoTyping, notifyTyping, notifyStopped };
}
