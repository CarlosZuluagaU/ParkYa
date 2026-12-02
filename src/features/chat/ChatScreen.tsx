import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Ionicons } from '@expo/vector-icons';
import { isSameDay, isToday, isYesterday } from 'date-fns';

import { Avatar, Chip, IconButton, Text, useToast } from '../../components';
import {
  selectConversation,
  useMessagesStore,
  useReservationsStore,
  useSpacesStore,
} from '../../store';
import { useTheme } from '../../theme';
import { formatDayMonth, formatTime } from '../../utils/date';
import { MOCK_USERS } from '../../services/mock/users.mock';
import {
  canChat,
  MESSAGE_MAX_LENGTH,
  RESERVATION_STATUS_LABELS,
  type ChatMessage,
} from '../../types';
import { useCurrentOwner } from '../business/useCurrentOwner';
import type { RootStackParamList } from '../../navigation/types';
import { useTypingIndicator } from './useTypingIndicator';
import { setActiveChat } from '../../lib/notifications';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Chat'>;
type Rt = RouteProp<RootStackParamList, 'Chat'>;

/** Cada cuanto se revisa la conversacion abierta por si fallo el tiempo real. */
const CHAT_REFRESH_MS = 4000;

type Row =
  | { kind: 'message'; key: string; message: ChatMessage; mine: boolean }
  | { kind: 'day'; key: string; label: string };

const QUICK_REPLIES = {
  driver: ['Voy en camino', 'Ya llegue a la entrada', '¿Por donde es la entrada?', 'Llego unos minutos tarde'],
  owner: ['Te esperamos', 'Muestra tu QR en la caseta', '¿A que hora llegas?', 'La entrada es por la calle principal'],
} as const;

function dayLabel(iso: string): string {
  const d = new Date(iso);
  if (isToday(d)) return 'Hoy';
  if (isYesterday(d)) return 'Ayer';
  return formatDayMonth(iso);
}

/** Filas para una lista invertida: mas reciente primero, con separador por dia. */
function buildRows(messages: ChatMessage[], myId: string): Row[] {
  const rows: Row[] = [];
  messages.forEach((m, i) => {
    const prev = messages[i - 1];
    if (!prev || !isSameDay(new Date(prev.createdAt), new Date(m.createdAt))) {
      rows.push({ kind: 'day', key: `day-${m.id}`, label: dayLabel(m.createdAt) });
    }
    rows.push({ kind: 'message', key: m.id, message: m, mine: m.senderId === myId });
  });
  return rows.reverse();
}

/**
 * Chat en vivo de una reserva entre el conductor y el negocio. La misma
 * pantalla sirve a ambos lados: `as` dice desde cual se abrio.
 */
export function ChatScreen() {
  const navigation = useNavigation<Nav>();
  const { reservationId, as } = useRoute<Rt>().params;
  const theme = useTheme();
  const toast = useToast();
  const isFocused = useIsFocused();
  const owner = useCurrentOwner();

  const reservation = useReservationsStore((s) => s.getById(reservationId));
  const space = useSpacesStore((s) =>
    reservation ? s.getSpaceById(reservation.spaceId) : undefined,
  );
  const messages = useMessagesStore(
    useShallow((s) => selectConversation(s.messages, reservationId)),
  );
  const send = useMessagesStore((s) => s.send);
  const retry = useMessagesStore((s) => s.retry);
  const markRead = useMessagesStore((s) => s.markRead);
  const refreshConversation = useMessagesStore((s) => s.refreshConversation);

  const myId =
    as === 'driver' ? (reservation?.driverId ?? '') : (space?.ownerId ?? owner.id);
  const { peerTyping, notifyTyping, notifyStopped } = useTypingIndicator(reservationId, myId);
  const [draft, setDraft] = useState('');

  const open = reservation ? canChat(reservation) : false;
  const rows = useMemo(() => buildRows(messages, myId), [messages, myId]);

  const peerName =
    as === 'driver'
      ? (space?.name ?? 'Parqueadero')
      : (reservation?.driverName ??
        MOCK_USERS.find((u) => u.id === reservation?.driverId)?.fullName ??
        'Conductor');
  const peerAvatar = as === 'driver' ? space?.photos[0] : undefined;
  const context =
    as === 'driver'
      ? (space?.address ?? '')
      : [reservation?.vehiclePlate, space?.name].filter(Boolean).join(' · ');

  // Con este chat en pantalla no se muestran sus push (ya se ven los mensajes).
  useEffect(() => {
    if (!isFocused) return undefined;
    setActiveChat(reservationId);
    return () => setActiveChat(null);
  }, [isFocused, reservationId]);

  // Respaldo del tiempo real: si se pierde un evento, el mensaje aparece igual
  // a los pocos segundos mientras el chat esta abierto.
  useEffect(() => {
    if (!isFocused) return undefined;
    const tick = () => {
      if (AppState.currentState === 'active') {
        refreshConversation(reservationId).catch(() => undefined);
      }
    };
    tick();
    const id = setInterval(tick, CHAT_REFRESH_MS);
    return () => clearInterval(id);
  }, [isFocused, reservationId, refreshConversation]);

  // Mientras la pantalla esta a la vista, lo que llega queda leido.
  useEffect(() => {
    if (!isFocused || !myId || AppState.currentState !== 'active') return;
    markRead(reservationId, myId).catch(() => undefined);
  }, [isFocused, messages.length, reservationId, myId, markRead]);

  const submit = (text: string) => {
    const body = text.trim();
    if (!body || !open || !myId) return;
    setDraft('');
    notifyStopped();
    send(reservationId, myId, body).catch((e: Error) =>
      toast.show(`No se envio el mensaje: ${e.message}`, 'error'),
    );
  };

  const renderRow = ({ item }: { item: Row }) => {
    if (item.kind === 'day') {
      return (
        <View style={styles.day}>
          <Text
            variant="overline"
            style={{
              color: theme.colors.textTertiary,
              backgroundColor: theme.colors.surfaceAlt,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: 4,
              borderRadius: theme.radii.pill,
              overflow: 'hidden',
            }}
          >
            {item.label}
          </Text>
        </View>
      );
    }

    const { message: m, mine } = item;
    const fg = mine ? theme.colors.onPrimary : theme.colors.text;
    const meta = mine ? 'rgba(252,255,252,0.78)' : theme.colors.textTertiary;
    let statusIcon: keyof typeof Ionicons.glyphMap | null = null;
    if (mine) {
      if (m.failed) statusIcon = 'alert-circle';
      else if (m.pending) statusIcon = 'time-outline';
      else statusIcon = m.readAt ? 'checkmark-done' : 'checkmark';
    }

    return (
      <View style={{ alignItems: mine ? 'flex-end' : 'flex-start', marginVertical: 3 }}>
        <Pressable
          disabled={!m.failed}
          onPress={() => retry(m.id).catch(() => undefined)}
          accessibilityLabel={m.failed ? 'Reintentar envio' : undefined}
          style={{
            maxWidth: '80%',
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: 18,
            borderBottomRightRadius: mine ? 6 : 18,
            borderBottomLeftRadius: mine ? 18 : 6,
            backgroundColor: mine ? theme.colors.primary : theme.colors.surfaceAlt,
            opacity: m.pending ? 0.75 : 1,
          }}
        >
          <Text variant="body" style={{ color: fg }}>
            {m.body}
          </Text>
          <View style={styles.meta}>
            <Text variant="caption" style={{ color: meta, fontSize: 11 }}>
              {formatTime(m.createdAt)}
            </Text>
            {statusIcon ? (
              <Ionicons
                name={statusIcon}
                size={14}
                color={m.failed ? theme.colors.onPrimary : meta}
                accessibilityLabel={m.readAt ? 'Leido' : undefined}
              />
            ) : null}
          </View>
        </Pressable>
        {m.failed ? (
          <Text variant="caption" style={{ color: theme.colors.danger, marginTop: 2 }}>
            No se envio · toca para reintentar
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />

      {/* Encabezado */}
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderBottomColor: theme.colors.divider,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <IconButton accessibilityLabel="Volver" variant="ghost" onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.text} />
        </IconButton>
        <Avatar uri={peerAvatar} name={peerName} size={40} />
        <View style={styles.flex}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {peerName}
          </Text>
          <Text
            variant="caption"
            numberOfLines={1}
            style={{ color: peerTyping ? theme.colors.primary : theme.colors.textSecondary }}
          >
            {peerTyping ? 'escribiendo…' : context || 'Chat de la reserva'}
          </Text>
        </View>
        {reservation ? (
          <View
            style={{
              backgroundColor: theme.colors.primaryMuted,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: theme.radii.pill,
            }}
          >
            <Text variant="caption" style={{ color: theme.colors.primary, fontSize: 12 }}>
              {RESERVATION_STATUS_LABELS[reservation.status]}
            </Text>
          </View>
        ) : null}
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <FlatList
          inverted
          data={rows}
          keyExtractor={(r) => r.key}
          renderItem={renderRow}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
          }}
          ListHeaderComponent={
            peerTyping ? (
              <View style={{ alignItems: 'flex-start', marginVertical: 3 }}>
                <View
                  style={{
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: 18,
                    borderBottomLeftRadius: 6,
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                  }}
                >
                  <Text variant="body" style={{ color: theme.colors.textTertiary }}>
                    • • •
                  </Text>
                </View>
              </View>
            ) : undefined
          }
        />

        {/* Fuera de la lista: dentro de una lista invertida se veria volteado. */}
        {rows.length === 0 && !peerTyping ? (
          <View style={[StyleSheet.absoluteFill, styles.empty, { pointerEvents: 'none' }]}>
            <Ionicons name="chatbubbles-outline" size={40} color={theme.colors.textTertiary} />
            <Text variant="subtitle" center style={{ marginTop: theme.spacing.md }}>
              {as === 'driver' ? 'Escribele al parqueadero' : 'Escribele al conductor'}
            </Text>
            <Text
              variant="caption"
              center
              style={{ color: theme.colors.textSecondary, marginTop: 4, maxWidth: 260 }}
            >
              {as === 'driver'
                ? 'Pregunta por la entrada, el tamano del cupo o avisa si llegas tarde.'
                : 'Coordina la llegada o resuelve dudas sobre la reserva.'}
            </Text>
          </View>
        ) : null}

        {open ? (
          <View
            style={{
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: theme.colors.divider,
              backgroundColor: theme.colors.surface,
            }}
          >
            {draft.length === 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  gap: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.md,
                  paddingTop: theme.spacing.sm,
                }}
              >
                {QUICK_REPLIES[as].map((q) => (
                  <Chip key={q} label={q} onPress={() => submit(q)} />
                ))}
              </ScrollView>
            ) : null}
            <View style={[styles.composer, { padding: theme.spacing.sm, gap: theme.spacing.sm }]}>
              <TextInput
                value={draft}
                onChangeText={(t) => {
                  setDraft(t);
                  if (t.trim()) notifyTyping();
                }}
                placeholder="Escribe un mensaje"
                placeholderTextColor={theme.colors.textTertiary}
                selectionColor={theme.colors.primary}
                cursorColor={theme.colors.primary}
                multiline
                maxLength={MESSAGE_MAX_LENGTH}
                accessibilityLabel="Mensaje"
                style={[
                  theme.typography.textVariants.body,
                  styles.input,
                  {
                    color: theme.colors.text,
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: 22,
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              />
              <IconButton
                variant="primary"
                accessibilityLabel="Enviar mensaje"
                onPress={() => submit(draft)}
                style={{ opacity: draft.trim() ? 1 : 0.5 }}
              >
                <Ionicons name="send" size={18} color={theme.colors.onPrimary} />
              </IconButton>
            </View>
          </View>
        ) : (
          <View
            style={{
              padding: theme.spacing.lg,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: theme.colors.divider,
            }}
          >
            <Text variant="caption" center style={{ color: theme.colors.textSecondary }}>
              {reservation
                ? 'Esta reserva ya termino: el chat queda solo para consulta.'
                : 'No se encontro la reserva de este chat.'}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  day: { alignItems: 'center', marginVertical: 10 },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 2,
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
  composer: { flexDirection: 'row', alignItems: 'flex-end' },
  input: { flex: 1, minHeight: 44, maxHeight: 120, paddingTop: 11, paddingBottom: 11 },
});
