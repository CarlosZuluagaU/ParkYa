import React from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { KpiStatCard, ScreenContainer, Text } from '../../../components';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { useCurrentOwner } from '../useCurrentOwner';

export function DashboardScreen() {
  const theme = useTheme();
  const owner = useCurrentOwner();

  const spaces = useSpacesStore(useShallow((s) => s.getSpacesByOwner(owner.id)));
  const reservations = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds)),
  );

  const available = spaces.filter((s) => s.status === 'available').length;
  const openReservations = reservations.filter((r) =>
    ['pending', 'confirmed', 'active'].includes(r.status),
  ).length;
  const todayEarnings = reservations
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.total, 0);

  return (
    <ScreenContainer scroll glow="subtle">
      <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
        {owner.businessName}
      </Text>
      <Text variant="display">Panel</Text>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
        <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <KpiStatCard label="Espacios activos" value={`${available}/${spaces.length}`} />
          <KpiStatCard label="Reservas abiertas" value={String(openReservations)} />
        </View>
        <KpiStatCard
          label="Ingresos liquidados"
          value={formatCOP(todayEarnings)}
          delta="Acumulado de sesiones completadas"
          deltaTone="up"
        />
      </View>
    </ScreenContainer>
  );
}
