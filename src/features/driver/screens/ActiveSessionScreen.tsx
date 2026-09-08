import React, { useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  AccessCode,
  Button,
  GlassPanel,
  GlowBackground,
  ScreenContainer,
  Text,
  Timer,
  useToast,
} from '../../../components';
import { useLiveDuration } from '../../../hooks/useLiveDuration';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { spotLabel } from '../../../utils/hash';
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
  const extend = useReservationsStore((s) => s.extend);
  const space = useSpacesStore((s) =>
    reservation ? s.getSpaceById(reservation.spaceId) : undefined,
  );
  const seconds = useLiveDuration(reservation?.checkInTime);
  const [busy, setBusy] = useState(false);

  const spot = useMemo(
    () => spotLabel(reservationId, space?.totalSlots ?? 40),
    [reservationId, space?.totalSlots],
  );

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

  const handleExtend = () => {
    extend(reservationId, 1);
    toast.show('Sesion extendida 1 hora', 'success');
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
    <ScreenContainer padded={false}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <GlowBackground intensity="subtle" />

        <View
          style={{
            alignItems: 'center',
            marginTop: theme.spacing.xl,
            paddingHorizontal: theme.spacing.xl,
          }}
        >
          <Text
            variant="overline"
            center
            style={{ color: theme.colors.textSecondary, letterSpacing: 0.6 }}
          >
            Sesion activa · {space?.name ?? 'Parqueadero'}
          </Text>

          <View
            style={{
              marginTop: theme.spacing.md,
              backgroundColor: theme.colors.primaryMuted,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: theme.radii.pill,
            }}
          >
            <Text variant="subtitle" style={{ color: theme.colors.primary }}>
              Espacio {spot}
            </Text>
          </View>

          <View style={{ alignItems: 'center', marginTop: theme.spacing.xl }}>
            <Timer seconds={seconds} />
            <Text
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 4, fontWeight: '700' }}
            >
              tiempo transcurrido
            </Text>
          </View>
        </View>

        <GlassPanel
          style={{
            width: '86%',
            alignItems: 'center',
            marginTop: theme.spacing.xl,
          }}
        >
          <Text
            variant="overline"
            style={{ color: theme.colors.textSecondary, letterSpacing: 0.6 }}
          >
            Codigo de acceso
          </Text>
          <View style={{ marginTop: theme.spacing.md }}>
            <AccessCode size={150} seed={reservationId} />
          </View>
          <Text
            variant="caption"
            style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.md }}
          >
            Muestralo en la caseta de salida
          </Text>
        </GlassPanel>

        <View style={{ flex: 1 }} />

        <View
          style={{
            width: '100%',
            paddingHorizontal: theme.spacing.xl,
            paddingBottom: theme.spacing.lg,
            gap: theme.spacing.md,
          }}
        >
          <Button label="Extender +1h" variant="secondary" onPress={handleExtend} />
          <Button
            label={busy ? 'Cerrando...' : 'Finalizar sesion'}
            onPress={finish}
            loading={busy}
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
      </View>
    </ScreenContainer>
  );
}
