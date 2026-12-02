import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  GlassPanel,
  IconButton,
  MiniMap,
  ScreenContainer,
  SegmentedControl,
  Text,
  useToast,
  type SegmentOption,
} from '../../../components';
import {
  useReservationsStore,
  useSpacesStore,
  useVehiclesStore,
} from '../../../store';
import { useTheme } from '../../../theme';
import { screenPaddingX } from '../../../theme/spacing';
import {
  ARRIVAL_GRACE_MINUTES,
  VEHICLE_TYPE_ICONS,
  VEHICLE_TYPE_LABELS,
  type PaymentMethod,
} from '../../../types';
import { formatCOP } from '../../../utils/currency';
import { openDirections } from '../../../utils/geo';
import { useCurrentDriver } from '../useCurrentDriver';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Reserve'>;
type Rt = RouteProp<RootStackParamList, 'Reserve'>;
type MciName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Espeja `FEE_RATE` de `reservationsService` para el resumen previo. */
const FEE_RATE = 0.09;

type DurationValue = '1' | '2' | '3' | 'day';
const DURATIONS: SegmentOption<DurationValue>[] = [
  { value: '1', label: '1 h' },
  { value: '2', label: '2 h' },
  { value: '3', label: '3 h' },
  { value: 'day', label: 'Dia' },
];
const DURATION_HOURS: Record<DurationValue, number> = { '1': 1, '2': 2, '3': 3, day: 24 };

const PAY_LABELS: Record<PaymentMethod, string> = {
  card: 'Tarjeta',
  cash: 'Efectivo',
  wallet: 'Billetera',
};
const PAYMENTS: SegmentOption<PaymentMethod>[] = (
  Object.keys(PAY_LABELS) as PaymentMethod[]
).map((k) => ({ value: k, label: PAY_LABELS[k] }));

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text
        variant={strong ? 'bodyStrong' : 'body'}
        style={{ color: theme.colors.textSecondary }}
      >
        {label}
      </Text>
      <Text variant={strong ? 'price' : 'bodyStrong'}>{value}</Text>
    </View>
  );
}

export function ReserveScreen() {
  const navigation = useNavigation<Nav>();
  const { spaceId } = useRoute<Rt>().params;
  const theme = useTheme();
  const toast = useToast();
  const driver = useCurrentDriver();

  const space = useSpacesStore((s) => s.getSpaceById(spaceId));
  const vehicles = useVehiclesStore((s) => s.vehicles);
  const getDefault = useVehiclesStore((s) => s.getDefault);
  const createReservation = useReservationsStore((s) => s.createReservation);

  const myVehicles = useMemo(
    () => vehicles.filter((v) => v.ownerId === driver.id),
    [vehicles, driver.id],
  );

  const [vehicleId, setVehicleId] = useState(
    () => getDefault(driver.id)?.id ?? myVehicles[0]?.id ?? '',
  );
  // Si el vehiculo elegido ya no existe (o no habia ninguno y se acaba de agregar
  // uno desde aqui), se toma el predeterminado o el primero.
  useEffect(() => {
    if (myVehicles.some((v) => v.id === vehicleId)) return;
    setVehicleId(getDefault(driver.id)?.id ?? myVehicles[0]?.id ?? '');
  }, [myVehicles, vehicleId, getDefault, driver.id]);

  const [duration, setDuration] = useState<DurationValue>('2');
  const [payment, setPayment] = useState<PaymentMethod>('card');
  const [busy, setBusy] = useState(false);

  const hours = DURATION_HOURS[duration];
  const subtotal = space
    ? Math.round((duration === 'day' && space.pricePerDay ? space.pricePerDay : space.pricePerHour * hours))
    : 0;
  const fees = Math.round(subtotal * FEE_RATE);
  const total = subtotal + fees;

  const confirm = async () => {
    if (!space || busy) return;
    if (!vehicleId) {
      toast.show('Agrega un vehiculo en tu perfil antes de reservar', 'error');
      return;
    }
    setBusy(true);
    try {
      const start = new Date();
      const end = new Date(start.getTime() + hours * 3_600_000);
      const reservation = await createReservation({
        spaceId,
        driverId: driver.id,
        vehicleId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        pricePerHour: space.pricePerHour,
        paymentMethod: payment,
      });
      toast.show('Reserva confirmada', 'success');
      navigation.replace('ActiveSession', { reservationId: reservation.id });
    } catch (e) {
      // El backend explica el motivo (sin cupos, reserva en curso, etc.).
      toast.show((e as Error).message || 'No se pudo crear la reserva', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!space) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Espacio no encontrado"
          message="No esta en el store. Vuelve y elige otro."
          ctaLabel="Volver"
          onCtaPress={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

  // Los cupos llegan en vivo: puede agotarse mientras se llena el formulario.
  const soldOut = space.status === 'disabled' || space.availableSlots <= 0;

  return (
    <ScreenContainer padded={false} glow="subtle">
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
            <IconButton accessibilityLabel="Volver" onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
            </IconButton>
            <Text variant="display">Reservar</Text>
          </View>
          <Text
            variant="body"
            style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.xs }}
          >
            {space.name}
          </Text>
          <Text
            variant="caption"
            style={{
              color: soldOut ? theme.colors.danger : theme.colors.textTertiary,
              marginTop: 2,
            }}
          >
            {soldOut
              ? 'Este espacio se quedo sin cupos'
              : `${space.availableSlots} de ${space.totalSlots} cupos disponibles · tienes ${ARRIVAL_GRACE_MINUTES} min para llegar`}
          </Text>

          <MiniMap
            coordinates={space.coordinates}
            status={space.status}
            pricePerHour={space.pricePerHour}
            height={110}
            onPress={() => openDirections(space.coordinates)}
            style={{ marginTop: theme.spacing.md }}
          />

          <Text variant="overline" style={[styles.label, { color: theme.colors.textTertiary }]}>
            Vehiculo
          </Text>
          {myVehicles.length === 0 ? (
            <Text
              variant="caption"
              onPress={() => navigation.navigate('EditVehicle', {})}
              style={{ color: theme.colors.primary, fontWeight: '700' }}
            >
              Agrega un vehiculo para poder reservar
            </Text>
          ) : null}
          {myVehicles.map((v) => {
            const selected = v.id === vehicleId;
            return (
              <Card
                key={v.id}
                onPress={() => setVehicleId(v.id)}
                elevation="sm"
                style={{
                  marginBottom: theme.spacing.sm,
                  borderWidth: selected ? 1.5 : StyleSheet.hairlineWidth,
                  borderColor: selected ? theme.colors.primary : theme.colors.border,
                }}
              >
                <View style={styles.vehicleRow}>
                  <MaterialCommunityIcons
                    name={VEHICLE_TYPE_ICONS[v.type] as MciName}
                    size={24}
                    color={selected ? theme.colors.primary : theme.colors.textSecondary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{v.plate}</Text>
                    <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
                      {VEHICLE_TYPE_LABELS[v.type]}
                      {v.brand ? ` - ${v.brand} ${v.model ?? ''}`.trimEnd() : ''}
                    </Text>
                  </View>
                  <Ionicons
                    name={selected ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={selected ? theme.colors.primary : theme.colors.textTertiary}
                  />
                </View>
              </Card>
            );
          })}

          <Text variant="overline" style={[styles.label, { color: theme.colors.textTertiary }]}>
            Duracion
          </Text>
          <SegmentedControl
            options={DURATIONS}
            value={duration}
            onChange={setDuration}
          />

          <Text variant="overline" style={[styles.label, { color: theme.colors.textTertiary }]}>
            Metodo de pago
          </Text>
          <SegmentedControl options={PAYMENTS} value={payment} onChange={setPayment} />

          <GlassPanel style={{ marginTop: theme.spacing.xl }}>
            <Row
              label={
                duration === 'day' && space.pricePerDay
                  ? `Tarifa dia (${formatCOP(space.pricePerDay)})`
                  : `${formatCOP(space.pricePerHour)} x ${hours} h`
              }
              value={formatCOP(subtotal)}
            />
            <Row label="Servicio ParkYa (9%)" value={formatCOP(fees)} />
            <Divider style={{ marginVertical: theme.spacing.sm }} />
            <Row label="Total" value={formatCOP(total)} strong />
          </GlassPanel>
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              borderTopColor: theme.colors.border,
              backgroundColor: theme.colors.background,
            },
          ]}
        >
          <View>
            <Text variant="caption" style={{ color: theme.colors.textTertiary }}>
              Total
            </Text>
            <Text variant="price">{formatCOP(total)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Button
              label={soldOut ? 'Sin cupos' : busy ? 'Confirmando...' : 'Confirmar reserva'}
              loading={busy}
              disabled={!vehicleId || soldOut}
              onPress={confirm}
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingX,
    paddingTop: 16,
    paddingBottom: 24,
  },
  label: { marginTop: 24, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: screenPaddingX,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
