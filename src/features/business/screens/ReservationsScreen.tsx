import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { isToday } from 'date-fns';

import {
  Avatar,
  Button,
  Card,
  Chip,
  EmptyState,
  ScreenContainer,
  StatusDot,
  Text,
} from '../../../components';
import { useReservationsStore, useSpacesStore, useVehiclesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatTime } from '../../../utils/date';
import { MOCK_USERS } from '../../../services/mock/users.mock';
import { useCurrentOwner } from '../useCurrentOwner';
import type { Reservation } from '../../../types';

type Filter = 'pending' | 'today' | 'confirmed';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'today', label: 'Hoy' },
  { value: 'confirmed', label: 'Confirmadas' },
];

function driverName(driverId: string): string {
  const user = MOCK_USERS.find((u) => u.id === driverId);
  return user?.fullName ?? 'Conductor';
}

export function ReservationsScreen() {
  const theme = useTheme();
  const owner = useCurrentOwner();
  const [filter, setFilter] = useState<Filter>('pending');

  const all = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds)),
  );
  const getSpaceById = useSpacesStore((s) => s.getSpaceById);
  const vehicles = useVehiclesStore((s) => s.vehicles);
  const confirmReservation = useReservationsStore((s) => s.confirm);
  const rejectReservation = useReservationsStore((s) => s.reject);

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
    const plate = vehicles.find((v) => v.id === r.vehicleId)?.plate ?? '—';
    const isPending = r.status === 'pending';

    return (
      <Card key={r.id} style={{ marginBottom: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Avatar name={driverName(r.driverId)} size={40} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {driverName(r.driverId)}
            </Text>
            <Text variant="caption" style={{ color: theme.colors.textSecondary, marginTop: 2 }}>
              {getSpaceById(r.spaceId)?.name ?? r.spaceId} · {plate}
            </Text>
            <Text variant="caption" style={{ color: theme.colors.textTertiary, marginTop: 2 }}>
              {formatTime(r.startTime)}
              {r.endTime ? ` – ${formatTime(r.endTime)}` : ''}
            </Text>
          </View>
          {!isPending ? <StatusDot status={r.status} /> : null}
        </View>

        {isPending ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button
                label="Rechazar"
                variant="danger"
                onPress={() => rejectReservation(r.id)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Aceptar" onPress={() => confirmReservation(r.id)} />
            </View>
          </View>
        ) : null}
      </Card>
    );
  };

  return (
    <ScreenContainer scroll>
      <Text variant="display">Reservas</Text>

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
