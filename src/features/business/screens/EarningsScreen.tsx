import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { format, isSameMonth } from 'date-fns';
import { es } from 'date-fns/locale';

import {
  BarChart,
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

function reservationDate(r: { checkOutTime?: string; createdAt: string }): Date {
  return new Date(r.checkOutTime ?? r.createdAt);
}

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

  // Mes con actividad mas reciente (evita un grafico vacio si "hoy" aun no
  // tiene sesiones completadas en los datos de demo).
  const referenceMonth = useMemo(() => {
    if (completed.length === 0) return new Date();
    const latest = completed.reduce((max, r) => {
      const d = reservationDate(r);
      return d > max ? d : max;
    }, reservationDate(completed[0]));
    return latest;
  }, [completed]);

  const { weeklyTotal, bars } = useMemo(() => {
    const weeks = [0, 0, 0, 0];
    let total = 0;
    completed.forEach((r) => {
      const d = reservationDate(r);
      if (!isSameMonth(d, referenceMonth)) return;
      const bucket = Math.min(3, Math.floor((d.getDate() - 1) / 7));
      weeks[bucket] += r.subtotal;
      total += r.subtotal;
    });
    const max = Math.max(1, ...weeks);
    const topIndex = weeks.indexOf(Math.max(...weeks));
    return {
      weeklyTotal: total,
      bars: weeks.map((v, i) => ({
        label: `Sem ${i + 1}`,
        value: v / max,
        highlight: i === topIndex && v > 0,
      })),
    };
  }, [completed, referenceMonth]);

  const monthLabel = format(referenceMonth, 'MMMM yyyy', { locale: es });

  return (
    <ScreenContainer scroll glow="subtle">
      <Text variant="display">Ingresos</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <Text
          variant="overline"
          style={{ color: theme.colors.textTertiary, letterSpacing: 0.6, textTransform: 'capitalize' }}
        >
          Total · {monthLabel}
        </Text>
        <Text variant="display" style={{ marginTop: 6 }}>
          {formatCOP(weeklyTotal)}
        </Text>
        <BarChart data={bars} style={{ marginTop: theme.spacing.lg }} />
      </Card>

      <Card style={{ marginTop: theme.spacing.md }}>
        <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
          Disponible para retiro
        </Text>
        <PriceTag value={net} size="lg" style={{ marginTop: theme.spacing.xs }} />
        <Divider style={{ marginVertical: theme.spacing.md }} />
        <Row label="Bruto" value={formatCOP(gross)} />
        <Row label="Comision ParkYa" value={`- ${formatCOP(fees)}`} />
        <Row label="Sesiones completadas" value={String(completed.length)} />
      </Card>

      <Text
        variant="overline"
        style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.xl }}
      >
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
