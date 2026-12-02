import React, { useEffect, useMemo, useRef } from 'react';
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
import { useCountdown } from '../../../hooks/useCountdown';
import { useLiveDuration } from '../../../hooks/useLiveDuration';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatClock } from '../../../utils/date';
import { spotLabel } from '../../../utils/hash';
import type { RootStackParamList } from '../../../navigation/types';
import { ChatButton } from '../../chat/ChatButton';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ActiveSession'>;
type Rt = RouteProp<RootStackParamList, 'ActiveSession'>;

export function ActiveSessionScreen() {
  const navigation = useNavigation<Nav>();
  const { reservationId } = useRoute<Rt>().params;
  const theme = useTheme();
  const toast = useToast();

  const reservation = useReservationsStore((s) => s.getById(reservationId));
  const cancel = useReservationsStore((s) => s.cancel);
  const extend = useReservationsStore((s) => s.extend);
  const space = useSpacesStore((s) =>
    reservation ? s.getSpaceById(reservation.spaceId) : undefined,
  );
  const seconds = useLiveDuration(reservation?.checkInTime);
  const status = reservation?.status;
  // La entrada y la salida las registra la caseta al escanear el codigo.
  const hasEntered = status === 'active';
  const expireStale = useReservationsStore((s) => s.expireStale);
  const arrivalLeft = useCountdown(hasEntered ? undefined : reservation?.expiresAt);
  const hasDeadline = !hasEntered && reservation?.expiresAt != null;

  const spot = useMemo(
    () => spotLabel(reservationId, space?.totalSlots ?? 40),
    [reservationId, space?.totalSlots],
  );

  useEffect(() => {
    if (status === 'completed') {
      navigation.replace('Receipt', { reservationId });
    }
  }, [status, navigation, reservationId]);

  // Al agotarse el plazo se confirma el vencimiento sin esperar la revision periodica.
  useEffect(() => {
    if (hasDeadline && arrivalLeft === 0) void expireStale();
  }, [hasDeadline, arrivalLeft, expireStale]);

  const expiryNotified = useRef(false);
  useEffect(() => {
    if (status === 'expired' && !expiryNotified.current) {
      expiryNotified.current = true;
      toast.show('Tu reserva se vencio: no se registro la entrada a tiempo', 'error');
      navigation.navigate('DriverTabs');
    }
  }, [status, navigation, toast]);

  const handleExtend = async () => {
    try {
      await extend(reservationId, 1);
      toast.show('Sesion extendida 1 hora', 'success');
    } catch (e) {
      toast.show((e as Error).message, 'error');
    }
  };

  const confirmCancel = () => {
    Alert.alert('Cancelar reserva', 'Se anulara esta reserva sin cobro.', [
      { text: 'Volver', style: 'cancel' },
      {
        text: 'Cancelar reserva',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancel(reservationId);
            toast.show('Reserva cancelada', 'info');
            navigation.navigate('DriverTabs');
          } catch (e) {
            toast.show((e as Error).message, 'error');
          }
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
            {hasEntered ? 'Sesion activa' : 'Reserva confirmada'} · {space?.name ?? 'Parqueadero'}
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
            {hasEntered ? <Timer seconds={seconds} /> : null}
            {hasDeadline ? (
              <Text
                variant="title"
                style={{
                  color: arrivalLeft <= 120 ? theme.colors.danger : theme.colors.text,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatClock(arrivalLeft)}
              </Text>
            ) : null}
            <Text
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 4, fontWeight: '700' }}
            >
              {hasEntered
                ? 'tiempo transcurrido'
                : hasDeadline
                  ? 'para llegar antes de que se libere tu cupo'
                  : 'El tiempo empieza cuando registren tu entrada'}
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
            {hasEntered ? 'Muestralo en la caseta de salida' : 'Muestralo en la caseta de entrada'}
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
          {reservation ? (
            <ChatButton
              mode="button"
              label="Escribir al parqueadero"
              reservationId={reservationId}
              as="driver"
              myId={reservation.driverId}
            />
          ) : null}
          {hasEntered ? (
            <Button label="Extender +1h" variant="secondary" onPress={() => void handleExtend()} />
          ) : (
            <Text
              variant="caption"
              center
              onPress={confirmCancel}
              style={{ color: theme.colors.danger, paddingVertical: theme.spacing.sm }}
            >
              Cancelar reserva
            </Text>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
