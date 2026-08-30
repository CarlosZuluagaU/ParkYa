import React, { useMemo } from 'react';
import { Alert, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  ScreenContainer,
  Text,
  useToast,
} from '../../../components';
import { useVehiclesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { VEHICLE_TYPE_ICONS, VEHICLE_TYPE_LABELS } from '../../../types';
import { useCurrentDriver } from '../useCurrentDriver';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type MciName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export function VehiclesScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const toast = useToast();
  const driver = useCurrentDriver();

  const vehicles = useVehiclesStore((s) => s.vehicles);
  const setDefault = useVehiclesStore((s) => s.setDefault);
  const removeVehicle = useVehiclesStore((s) => s.removeVehicle);

  const myVehicles = useMemo(
    () => vehicles.filter((v) => v.ownerId === driver.id),
    [vehicles, driver.id],
  );

  const confirmRemove = (id: string, plate: string) => {
    Alert.alert('Eliminar vehiculo', `Se quitara ${plate} de tu cuenta.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          removeVehicle(id);
          toast.show('Vehiculo eliminado', 'info');
        },
      },
    ]);
  };

  return (
    <ScreenContainer scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconButton accessibilityLabel="Volver" onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
        </IconButton>
        <Text variant="title">Mis vehiculos</Text>
      </View>

      <View style={{ marginTop: theme.spacing.lg }}>
        <Button
          label="+ Nuevo vehiculo"
          variant="secondary"
          onPress={() => navigation.navigate('EditVehicle', {})}
        />
      </View>

      {myVehicles.length === 0 ? (
        <EmptyState
          title="Sin vehiculos"
          message="Agrega uno para reservar mas rapido."
          ctaLabel="Agregar vehiculo"
          onCtaPress={() => navigation.navigate('EditVehicle', {})}
        />
      ) : (
        <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.md }}>
          {myVehicles.map((v) => (
            <Card
              key={v.id}
              elevation="sm"
              onPress={() => navigation.navigate('EditVehicle', { vehicleId: v.id })}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                <MaterialCommunityIcons
                  name={VEHICLE_TYPE_ICONS[v.type] as MciName}
                  size={26}
                  color={theme.colors.textSecondary}
                />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                    <Text variant="bodyStrong">{v.plate}</Text>
                    {v.isDefault ? <Badge label="Predeterminado" tone="primary" /> : null}
                  </View>
                  <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
                    {VEHICLE_TYPE_LABELS[v.type]}
                    {v.brand ? ` - ${v.brand} ${v.model ?? ''}`.trimEnd() : ''}
                  </Text>
                </View>
                <IconButton
                  accessibilityLabel={`Eliminar ${v.plate}`}
                  variant="ghost"
                  onPress={() => confirmRemove(v.id, v.plate)}
                >
                  <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
                </IconButton>
              </View>

              {!v.isDefault ? (
                <Text
                  variant="caption"
                  onPress={() => {
                    setDefault(v.id);
                    toast.show(`${v.plate} es tu vehiculo por defecto`, 'success');
                  }}
                  style={{ color: theme.colors.primary, marginTop: theme.spacing.sm }}
                >
                  Usar como predeterminado
                </Text>
              ) : null}
            </Card>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}
