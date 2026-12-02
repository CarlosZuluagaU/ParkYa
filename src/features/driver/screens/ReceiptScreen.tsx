import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Button,
  Card,
  Divider,
  ScreenContainer,
  StarRating,
  Text,
} from '../../../components';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { formatDurationFromMinutes, formatTime } from '../../../utils/date';
import { canChat, PAYMENT_METHOD_LABELS } from '../../../types';
import type { RootStackParamList } from '../../../navigation/types';
import { ChatButton } from '../../chat/ChatButton';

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
  const [rating, setRating] = useState(4);

  return (
    <ScreenContainer scroll>
      <View style={{ alignItems: 'center', gap: theme.spacing.sm }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 999,
            backgroundColor: theme.colors.successMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={30} color={theme.colors.success} />
        </View>
        <Text variant="title" center style={{ textTransform: 'uppercase' }}>
          Sesion finalizada
        </Text>
        <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
          {space?.name ?? 'Parqueadero'}
        </Text>
      </View>

      <Card style={{ marginTop: theme.spacing.lg }}>
        {reservation ? (
          <>
            {reservation.checkInTime ? (
              <Line label="Entrada" value={formatTime(reservation.checkInTime)} />
            ) : null}
            {reservation.checkOutTime ? (
              <Line label="Salida" value={formatTime(reservation.checkOutTime)} />
            ) : null}
            <Line
              label="Tiempo total"
              value={
                reservation.durationMinutes != null
                  ? formatDurationFromMinutes(reservation.durationMinutes)
                  : '-'
              }
            />
            <Divider style={{ marginVertical: theme.spacing.sm }} />
            <Line label="Total pagado" value={formatCOP(reservation.total)} strong />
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

      <View style={{ alignItems: 'center', marginTop: theme.spacing.xl, gap: theme.spacing.md }}>
        <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
          ¿Como estuvo tu experiencia?
        </Text>
        <StarRating value={rating} onChange={setRating} />
      </View>

      <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.md }}>
        {reservation && canChat(reservation) ? (
          <ChatButton
            mode="button"
            label="¿Olvidaste algo? Escribe al parqueadero"
            reservationId={reservationId}
            as="driver"
            myId={reservation.driverId}
          />
        ) : null}
        <Button
          label="Volver al inicio"
          onPress={() => navigation.navigate('DriverTabs')}
        />
      </View>
    </ScreenContainer>
  );
}
