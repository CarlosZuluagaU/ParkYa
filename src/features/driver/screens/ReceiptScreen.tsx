import React from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Button,
  Card,
  Divider,
  ScreenContainer,
  Text,
} from '../../../components';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { formatDurationFromMinutes } from '../../../utils/date';
import { PAYMENT_METHOD_LABELS } from '../../../types';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Receipt'>;
type Rt = RouteProp<RootStackParamList, 'Receipt'>;

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text variant={strong ? 'bodyStrong' : 'body'} style={{ color: theme.colors.textSecondary }}>
        {label}
      </Text>
      <Text variant={strong ? 'price' : 'bodyStrong'}>{value}</Text>
    </View>
  );
}

export function ReceiptScreen() {
  const navigation = useNavigation<Nav>();
  const { reservationId } = useRoute<Rt>().params;
  const theme = useTheme();

  const reservation = useReservationsStore((s) => s.getById(reservationId));
  const space = useSpacesStore((s) =>
    reservation ? s.getSpaceById(reservation.spaceId) : undefined,
  );

  return (
    <ScreenContainer scroll>
      <Text variant="display">Recibo</Text>
      <Text variant="body" style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}>
        {space?.name ?? 'Parqueadero'}
      </Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        {reservation ? (
          <>
            <Line
              label="Duracion"
              value={
                reservation.durationMinutes != null
                  ? formatDurationFromMinutes(reservation.durationMinutes)
                  : '-'
              }
            />
            <Line label="Tarifa/hora" value={formatCOP(reservation.pricePerHourSnapshot)} />
            <Line label="Subtotal" value={formatCOP(reservation.subtotal)} />
            <Line label="Servicio ParkYa" value={formatCOP(reservation.fees)} />
            <Divider style={{ marginVertical: theme.spacing.sm }} />
            <Line label="Total" value={formatCOP(reservation.total)} strong />
            <Text
              variant="caption"
              style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.sm }}
            >
              Pago con {PAYMENT_METHOD_LABELS[reservation.paymentMethod]}
            </Text>
          </>
        ) : (
          <Text variant="body">Reserva no encontrada.</Text>
        )}
      </Card>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Button
          label="Volver al inicio"
          onPress={() => navigation.navigate('DriverTabs')}
        />
      </View>
    </ScreenContainer>
  );
}
