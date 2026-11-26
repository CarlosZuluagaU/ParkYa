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
import { canChat, type Reservation } from '../../../types';

type Filter = 'pending' | 'today' | 'confirmed';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'today', label: 'Hoy' },
  { value: 'confirmed', label: 'Confirmadas' },
];

function driverName(r: Reservation): string {
  return r.driverName ?? MOCK_USERS.find((u) => u.id === r.driverId)?.fullName ?? 'Conductor';
}

export function ReservationsScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const owner = useCurrentOwner();
  const [filter, setFilter] = useState<Filter>('pending');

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
  const confirmReservation = useReservationsStore((s) => s.confirm);
  const rejectReservation = useReservationsStore((s) => s.reject);
  const run = (action: Promise<void>) => {
    action.catch((e: Error) => toast.show(e.message, 'error'));
  };

  const rows = useMemo(() => {
    switch (filter) {
      case 'pending':
        return all.filter((r) => r.status === 'pending');
      case 'today':
        return all.filter((r) => isToday(new Date(r.startTime)));
      case 'confirmed':
        return all.filter((r) => r.status === 'confirmed');
      default:
        return all;
    }
  }, [all, filter]);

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
