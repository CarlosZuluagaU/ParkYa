import React, { useMemo, useState } from 'react';
import { Switch, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Button,
  Card,
  IconButton,
  Input,
  ScreenContainer,
  SegmentedControl,
  Text,
  useToast,
  type SegmentOption,
} from '../../../components';
import { useVehiclesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { VEHICLE_TYPE_LABELS, type VehicleType } from '../../../types';
import { useCurrentDriver } from '../useCurrentDriver';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EditVehicle'>;
type Rt = RouteProp<RootStackParamList, 'EditVehicle'>;

const TYPE_OPTIONS: SegmentOption<VehicleType>[] = (
  Object.keys(VEHICLE_TYPE_LABELS) as VehicleType[]
).map((t) => ({ value: t, label: VEHICLE_TYPE_LABELS[t] }));

export function EditVehicleScreen() {
  const navigation = useNavigation<Nav>();
  const vehicleId = useRoute<Rt>().params?.vehicleId;
  const theme = useTheme();
  const toast = useToast();
  const driver = useCurrentDriver();

  const vehicles = useVehiclesStore((s) => s.vehicles);
  const addVehicle = useVehiclesStore((s) => s.addVehicle);
  const updateVehicle = useVehiclesStore((s) => s.updateVehicle);
  const setDefault = useVehiclesStore((s) => s.setDefault);
  const existing = useMemo(
    () => vehicles.find((v) => v.id === vehicleId),
    [vehicles, vehicleId],
  );
  const isEdit = !!existing;

  const [plate, setPlate] = useState(existing?.plate ?? '');
  const [type, setType] = useState<VehicleType>(existing?.type ?? 'car');
  const [brand, setBrand] = useState(existing?.brand ?? '');
  const [model, setModel] = useState(existing?.model ?? '');
  const [color, setColor] = useState(existing?.color ?? '');
  const [isDefault, setIsDefault] = useState(existing?.isDefault ?? false);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!plate.trim()) {
      setError('La placa es obligatoria');
      return;
    }
    const patch = {
      plate: plate.trim().toUpperCase(),
      type,
      brand: brand.trim() || undefined,
      model: model.trim() || undefined,
      color: color.trim() || undefined,
      isDefault,
    };
    if (isEdit && existing) {
      updateVehicle(existing.id, patch);
      // `updateVehicle` es un merge plano: si se marco por defecto, hay que
      // desmarcar los demas explicitamente.
      if (isDefault && !existing.isDefault) setDefault(existing.id);
      toast.show('Vehiculo actualizado', 'success');
    } else {
      addVehicle({ ownerId: driver.id, ...patch });
      toast.show('Vehiculo agregado', 'success');
    }
    navigation.goBack();
  };

  return (
    <ScreenContainer scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconButton accessibilityLabel="Volver" onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
        </IconButton>
        <Text variant="title">{isEdit ? 'Editar vehiculo' : 'Nuevo vehiculo'}</Text>
      </View>

      <Card style={{ marginTop: theme.spacing.lg, gap: theme.spacing.md }}>
        <Input
          label="Placa"
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          maxLength={7}
          value={plate}
          onChangeText={(t) => {
            setPlate(t.toUpperCase().replace(/[^A-Z0-9-]/g, ''));
            if (error) setError(null);
          }}
          error={error}
          placeholder="ABC-123"
        />

        <View>
          <Text
            variant="caption"
            style={{ color: theme.colors.textSecondary, marginBottom: 6 }}
          >
            Tipo
          </Text>
          <SegmentedControl options={TYPE_OPTIONS} value={type} onChange={setType} />
        </View>

        <Input
          label="Marca"
          autoCapitalize="words"
          autoCorrect={false}
          value={brand}
          onChangeText={setBrand}
          placeholder="Mazda"
        />
        <Input
          label="Modelo"
          autoCapitalize="words"
          autoCorrect={false}
          value={model}
          onChangeText={setModel}
          placeholder="3"
        />
        <Input
          label="Color"
          autoCapitalize="sentences"
          value={color}
          onChangeText={setColor}
          placeholder="Gris"
        />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text variant="body">Vehiculo predeterminado</Text>
          <Switch
            value={isDefault}
            onValueChange={setIsDefault}
            trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
            thumbColor={theme.colors.surface}
          />
        </View>
      </Card>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        <Button label="Guardar" onPress={save} />
        <Button label="Cancelar" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </ScreenContainer>
  );
}
