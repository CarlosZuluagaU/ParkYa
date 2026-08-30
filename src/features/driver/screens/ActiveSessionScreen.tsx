import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Button,
  GlassPanel,
  ScreenContainer,
  StatusDot,
  Text,
  Timer,
  useToast,
} from '../../../components';
import { useLiveDuration } from '../../../hooks/useLiveDuration';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ActiveSession'>;
type Rt = RouteProp<RootStackParamList, 'ActiveSession'>;

export function ActiveSessionScreen() {
  const navigation = useNavigation<Nav>();
  const { reservationId } = useRoute<Rt>().params;
  const theme = useTheme();
  const toast = useToast();

  const reservation = useReservationsStore((s) => s.getById(reservationId));
  const checkOut = useReservationsStore((s) => s.checkOut);
  const cancel = useReservationsStore((s) => s.cancel);
  const space = useSpacesStore((s) =>
    reservation ? s.getSpaceById(reservation.spaceId) : undefined,
  );
  const seconds = useLiveDuration(reservation?.checkInTime);
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await checkOut(reservationId);
      toast.show('Sesion finalizada', 'success');
      navigation.navigate('Receipt', { reservationId });
    } finally {
      setBusy(false);
    }
  };

  const confirmCancel = () => {
    Alert.alert('Cancelar reserva', 'Se anulara esta reserva sin cobro.', [
      { text: 'Volver', style: 'cancel' },
      {
        text: 'Cancelar reserva',
        style: 'destructive',
        onPress: async () => {
          await cancel(reservationId);
          toast.show('Reserva cancelada', 'info');
          navigation.navigate('DriverTabs');
        },
      },
    ]);
  };

  return (
    <ScreenContainer glow="subtle">
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: theme.spacing.md }}>
        <StatusDot status={reservation?.status ?? 'active'} />
        <Text variant="heading" center>
          {space?.name ?? 'Sesion activa'}
        </Text>
        <GlassPanel style={{ alignItems: 'center', paddingVertical: theme.spacing.xl }}>
          <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
            Tiempo en el parqueadero
          </Text>
          <Timer seconds={seconds} style={{ marginTop: theme.spacing.sm }} />
        </GlassPanel>
      </View>

      <View style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.lg }}>
        <Button
          label={busy ? 'Cerrando...' : 'Finalizar y pagar'}
          onPress={finish}
        />
        <Button
          label="Ver recibo"
          variant="ghost"
          onPress={() => navigation.navigate('Receipt', { reservationId })}
        />
        <Text
          variant="caption"
          center
          onPress={confirmCancel}
          style={{ color: theme.colors.danger, paddingVertical: theme.spacing.sm }}
        >
          Cancelar reserva
        </Text>
      </View>
    </ScreenContainer>
  );
}
