import React, { useCallback, useRef, useState } from 'react';
import { Linking, StyleSheet, TextInput, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';

import {
  Button,
  EmptyState,
  IconButton,
  ScreenContainer,
  Text,
  useToast,
} from '../../../components';
import { useReservationsStore, useSpacesStore, useVehiclesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { RESERVATION_STATUS_LABELS } from '../../../types';
import { parseAccessCode } from '../../../utils/accessCode';
import { MOCK_USERS } from '../../../services/mock/users.mock';
import { reservationsService } from '../../../services/reservationsService';
import { useCurrentOwner } from '../useCurrentOwner';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ScanAccess'>;

type Scan = { kind: 'reservation'; reservationId: string } | { kind: 'error'; message: string };

export function ScanAccessScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const owner = useCurrentOwner();
  const isFocused = useIsFocused();

  const [permission, requestPermission] = useCameraPermissions();
  const [scan, setScan] = useState<Scan | null>(null);
  const [busy, setBusy] = useState(false);
  const [manualCode, setManualCode] = useState('');
  // `onBarcodeScanned` dispara varias veces por segundo; el ref evita procesar
  // el mismo codigo antes de que el estado alcance a actualizarse.
  const locked = useRef(false);

  const reservation = useReservationsStore((s) =>
    scan?.kind === 'reservation' ? s.getById(scan.reservationId) : undefined,
  );
  const checkIn = useReservationsStore((s) => s.checkIn);
  const checkOut = useReservationsStore((s) => s.checkOut);
  const space = useSpacesStore((s) =>
    reservation ? s.getSpaceById(reservation.spaceId) : undefined,
  );
  const plate = useVehiclesStore((s) =>
    reservation ? s.vehicles.find((v) => v.id === reservation.vehicleId)?.plate : undefined,
  );

  const handleScanned = useCallback(
    async ({ data }: BarcodeScanningResult) => {
      if (locked.current) return;
      locked.current = true;

      const reservationId = parseAccessCode(data);
      if (!reservationId) {
        setScan({ kind: 'error', message: 'Este codigo no es de ParkYa.' });
        return;
      }
      let found = useReservationsStore.getState().getById(reservationId);
      if (!found) {
        // Puede no haber llegado aun por tiempo real: se consulta al backend,
        // que solo devuelve reservas de los espacios de este negocio.
        found = await reservationsService.getById(reservationId).catch(() => undefined);
        if (found) useReservationsStore.getState().upsertReservation(found);
      }
      if (!found) {
        setScan({ kind: 'error', message: 'No se encontro la reserva de este codigo.' });
        return;
      }
      if (!owner.spaceIds.includes(found.spaceId)) {
        setScan({ kind: 'error', message: 'La reserva es de otro parqueadero.' });
        return;
      }
      setScan({ kind: 'reservation', reservationId });
    },
    [owner.spaceIds],
  );

  const reset = () => {
    locked.current = false;
    setScan(null);
    setManualCode('');
  };

  const register = async (action: 'in' | 'out') => {
    if (!reservation || busy) return;
    setBusy(true);
    try {
      if (action === 'in') {
        await checkIn(reservation.id);
        toast.show('Entrada registrada', 'success');
      } else {
        await checkOut(reservation.id);
        toast.show('Salida registrada', 'success');
      }
      reset();
    } catch (e) {
      toast.show((e as Error).message || 'No se pudo registrar. Intenta de nuevo.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!permission) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  if (!permission.granted) {
    return (
      <ScreenContainer>
        <IconButton onPress={() => navigation.goBack()} accessibilityLabel="Volver">
          <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
        </IconButton>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState
            title="Permiso de camara"
            message="ParkYa necesita la camara para leer el codigo de acceso del conductor."
          />
          <Button
            label={permission.canAskAgain ? 'Permitir camara' : 'Abrir ajustes'}
            onPress={() =>
              permission.canAskAgain ? void requestPermission() : void Linking.openSettings()
            }
            style={{ marginTop: theme.spacing.lg }}
          />
        </View>
      </ScreenContainer>
    );
  }

  const driver = reservation
    ? (reservation.driverName ??
      MOCK_USERS.find((u) => u.id === reservation.driverId)?.fullName ??
      'Conductor')
    : null;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Solo puede haber un preview de camara activo: se desmonta al perder foco. */}
      {isFocused ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={scan ? undefined : (result) => void handleScanned(result)}
        />
      ) : null}

      <View style={[styles.header, { top: insets.top + theme.spacing.sm }]}>
        <IconButton onPress={() => navigation.goBack()} accessibilityLabel="Volver">
          <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
        </IconButton>
      </View>

      {!scan ? (
        <View style={styles.center} pointerEvents="box-none">
          <View style={[styles.frame, { borderRadius: theme.radii.lg }]} />
          <Text variant="bodyStrong" center style={styles.hint}>
            Apunta al codigo de acceso del conductor
          </Text>
          <View
            style={[
              styles.manualRow,
              {
                backgroundColor: 'rgba(4,15,15,0.72)',
                borderRadius: theme.radii.md,
                marginTop: 24,
              },
            ]}
          >
            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="ID de reserva (demo)"
              placeholderTextColor="rgba(255,255,255,0.45)"
              style={styles.manualInput}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="go"
              onSubmitEditing={() => {
                if (manualCode.trim()) {
                  void handleScanned({ data: `PARKYA:${manualCode.trim()}` } as BarcodeScanningResult);
                }
              }}
            />
            <Ionicons
              name="arrow-forward-circle"
              size={28}
              color={manualCode.trim() ? '#FFFFFF' : 'rgba(255,255,255,0.3)'}
              onPress={() => {
                if (manualCode.trim()) {
                  void handleScanned({ data: `PARKYA:${manualCode.trim()}` } as BarcodeScanningResult);
                }
              }}
            />
          </View>
        </View>
      ) : null}

      {scan ? (
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radii.lg,
              borderTopRightRadius: theme.radii.lg,
              padding: theme.spacing.xl,
              paddingBottom: insets.bottom + theme.spacing.xl,
              gap: theme.spacing.md,
            },
          ]}
        >
          {scan.kind === 'error' || !reservation ? (
            <>
              <Text variant="heading">Codigo no valido</Text>
              <Text variant="body" style={{ color: theme.colors.textSecondary }}>
                {scan.kind === 'error' ? scan.message : 'No se encontro la reserva de este codigo.'}
              </Text>
              <Button label="Escanear otro" onPress={reset} />
            </>
          ) : (
            <>
              <Text variant="overline" style={{ color: theme.colors.textSecondary }}>
                {RESERVATION_STATUS_LABELS[reservation.status]}
              </Text>
              <Text variant="heading">{driver}</Text>
              <Text variant="body" style={{ color: theme.colors.textSecondary }}>
                {space?.name ?? reservation.spaceId} · {reservation.vehiclePlate ?? plate ?? '—'}
              </Text>

              {reservation.status === 'confirmed' ? (
                <Button
                  label="Registrar entrada"
                  loading={busy}
                  onPress={() => void register('in')}
                />
              ) : reservation.status === 'active' ? (
                <Button
                  label="Registrar salida"
                  loading={busy}
                  onPress={() => void register('out')}
                />
              ) : (
                <Text variant="body" style={{ color: theme.colors.danger }}>
                  {reservation.status === 'pending'
                    ? 'La reserva aun no ha sido aceptada.'
                    : 'Esta reserva ya no esta vigente.'}
                </Text>
              )}
              <Button label="Escanear otro" variant="secondary" onPress={reset} />
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  header: { position: 'absolute', left: 16 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 240, height: 240, borderWidth: 3, borderColor: '#FFFFFF' },
  hint: { color: '#FFFFFF', marginTop: 20 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    width: 280,
  },
  manualInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: undefined,
    paddingVertical: 2,
  },
});
