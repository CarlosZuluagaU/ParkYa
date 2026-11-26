import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { isToday } from 'date-fns';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import {
  Avatar,
  Button,
  Card,
  Chip,
  EmptyState,
  IconButton,
  ScreenContainer,
  StatusDot,
  Text,
  useToast,
} from '../../../components';
import {
  useMessagesStore,
  useReservationsStore,
  useSpacesStore,
  useVehiclesStore,
} from '../../../store';
import { useTheme } from '../../../theme';
import { formatTime } from '../../../utils/date';
import { MOCK_USERS } from '../../../services/mock/users.mock';
import { useCurrentOwner } from '../useCurrentOwner';
import { ChatButton } from '../../chat/ChatButton';
import { canChat, OPEN_RESERVATION_STATUSES, type Reservation } from '../../../types';

type Filter = 'open' | 'today' | 'history';

// Con backend las reservas nacen confirmadas y pasan a "en curso" al escanear,
// asi que el filtro por defecto agrupa todo lo que sigue abierto.
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'open', label: 'Abiertas' },
  { value: 'today', label: 'Hoy' },
  { value: 'history', label: 'Historial' },
];

function driverName(r: Reservation): string {
  return r.driverName ?? MOCK_USERS.find((u) => u.id === r.driverId)?.fullName ?? 'Conductor';
}

export function ReservationsScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const owner = useCurrentOwner();
  const [filter, setFilter] = useState<Filter>('open');

  const all = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds)),
  );
  const getSpaceById = useSpacesStore((s) => s.getSpaceById);
  const vehicles = useVehiclesStore((s) => s.vehicles);
  const toast = useToast();
  // Reservas cerradas con conversacion: el chat sigue visible para consulta.
  const chatIds = useMessagesStore(
    useShallow((s) => [...new Set(s.messages.map((m) => m.reservationId))]),
  );
  const hasChat = useMemo(() => new Set(chatIds), [chatIds]);
  const unreadIds = useMessagesStore(
    useShallow((s) => [
      ...new Set(
        s.messages.filter((m) => m.senderId !== owner.id && !m.readAt).map((m) => m.reservationId),
      ),
    ]),
  );
  const confirmReservation = useReservationsStore((s) => s.confirm);
  const rejectReservation = useReservationsStore((s) => s.reject);
  const run = (action: Promise<void>) => {
    action.catch((e: Error) => toast.show(e.message, 'error'));
  };

  const rows = useMemo(() => {
    let list: Reservation[];
    switch (filter) {
      case 'open':
        list = all.filter((r) => OPEN_RESERVATION_STATUSES.includes(r.status));
        break;
      case 'today':
        list = all.filter((r) => isToday(new Date(r.startTime)));
        break;
      default:
        list = all.filter((r) => !OPEN_RESERVATION_STATUSES.includes(r.status));
    }
    // Las que tienen mensajes sin leer van primero, para encontrar el chat.
    const unread = new Set(unreadIds);
    return [...list].sort((a, b) => Number(unread.has(b.id)) - Number(unread.has(a.id)));
  }, [all, filter, unreadIds]);

  const renderCard = (r: Reservation) => {
    const plate = r.vehiclePlate ?? vehicles.find((v) => v.id === r.vehicleId)?.plate ?? '—';
    const isPending = r.status === 'pending';

    return (
      <Card key={r.id} style={{ marginBottom: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Avatar name={driverName(r)} size={40} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {driverName(r)}
            </Text>
            <Text variant="caption" style={{ color: theme.colors.textSecondary, marginTop: 2 }}>
              {getSpaceById(r.spaceId)?.name ?? r.spaceId} · {plate}
            </Text>
            <Text variant="caption" style={{ color: theme.colors.textTertiary, marginTop: 2 }}>
              {formatTime(r.startTime)}
              {r.endTime ? ` – ${formatTime(r.endTime)}` : ''}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: theme.spacing.sm }}>
            {!isPending ? <StatusDot status={r.status} /> : null}
            {canChat(r) || hasChat.has(r.id) ? (
              <ChatButton reservationId={r.id} as="owner" myId={owner.id} />
            ) : null}
          </View>
        </View>

        {isPending ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button
                label="Rechazar"
                variant="danger"
                onPress={() => run(rejectReservation(r.id))}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Aceptar" onPress={() => run(confirmReservation(r.id))} />
            </View>
          </View>
        ) : null}
      </Card>
    );
  };

  return (
    <ScreenContainer scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="display">Reservas</Text>
        <IconButton
          variant="primary"
          accessibilityLabel="Escanear codigo de acceso"
          onPress={() => navigation.navigate('ScanAccess')}
        >
          <Ionicons name="qr-code-outline" size={20} color={theme.colors.onPrimary} />
        </IconButton>
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.lg,
          marginBottom: theme.spacing.lg,
        }}
      >
        {FILTERS.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            selected={filter === f.value}
            onPress={() => setFilter(f.value)}
          />
        ))}
      </View>

      {rows.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          message="No hay reservas que coincidan con este filtro."
        />
      ) : (
        rows.map(renderCard)
      )}
    </ScreenContainer>
  );
}
