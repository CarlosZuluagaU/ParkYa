import React from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import {
  Card,
  Divider,
  PriceTag,
  ScreenContainer,
  Text,
} from '../../../components';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { useCurrentOwner } from '../useCurrentOwner';

export function EarningsScreen() {
  const theme = useTheme();
  const owner = useCurrentOwner();

  const reservations = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds)),
  );
  const getSpaceById = useSpacesStore((s) => s.getSpaceById);

  const completed = reservations.filter((r) => r.status === 'completed');
  const gross = completed.reduce((sum, r) => sum + r.subtotal, 0);
  const fees = completed.reduce((sum, r) => sum + r.fees, 0);
  const net = gross; // el owner recibe el subtotal; fees se los queda ParkYa

  const bySpace = new Map<string, number>();
  completed.forEach((r) => {
    bySpace.set(r.spaceId, (bySpace.get(r.spaceId) ?? 0) + r.subtotal);
  });

  return (
    <ScreenContainer scroll glow="subtle">
      <Text variant="display">Ingresos</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
          Disponible para retiro
        </Text>
        <PriceTag value={net} size="lg" style={{ marginTop: theme.spacing.xs }} />
        <Divider style={{ marginVertical: theme.spacing.md }} />
        <Row label="Bruto" value={formatCOP(gross)} />
        <Row label="Comision ParkYa" value={`- ${formatCOP(fees)}`} />
        <Row label="Sesiones completadas" value={String(completed.length)} />
      </Card>

      <Text variant="overline" style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.xl }}>
        Por espacio
      </Text>
      <Card style={{ marginTop: theme.spacing.sm }}>
        {[...bySpace.entries()].length === 0 ? (
          <Text variant="body" style={{ color: theme.colors.textSecondary }}>
            Aun no hay ingresos liquidados.
          </Text>
        ) : (
          [...bySpace.entries()].map(([spaceId, amount], i) => (
            <View key={spaceId}>
              {i > 0 ? <Divider style={{ marginVertical: theme.spacing.sm }} /> : null}
              <Row label={getSpaceById(spaceId)?.name ?? spaceId} value={formatCOP(amount)} />
            </View>
          ))
        )}
      </Card>
    </ScreenContainer>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text variant="body" style={{ color: theme.colors.textSecondary }}>
        {label}
      </Text>
      <Text variant="bodyStrong">{value}</Text>
    </View>
  );
}
