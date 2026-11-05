import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Button,
  Card,
  Chip,
  Input,
  ScreenContainer,
  SegmentedControl,
  Switch,
  Text,
  useToast,
  type SegmentOption,
} from '../../../components';
import { useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import {
  AMENITY_LABELS,
  EMPTY_AMENITIES,
  SPACE_TYPE_LABELS,
  type SpaceAmenities,
  type SpaceType,
} from '../../../types';
import { useCurrentOwner } from '../useCurrentOwner';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EditSpace'>;
type Rt = RouteProp<RootStackParamList, 'EditSpace'>;

const TYPE_OPTIONS: SegmentOption<SpaceType>[] = (
  Object.keys(SPACE_TYPE_LABELS) as SpaceType[]
).map((value) => ({ value, label: SPACE_TYPE_LABELS[value] }));

const AMENITY_KEYS = Object.keys(EMPTY_AMENITIES) as Array<keyof SpaceAmenities>;

export function EditSpaceScreen() {
  const navigation = useNavigation<Nav>();
  const spaceId = useRoute<Rt>().params?.spaceId;
  const theme = useTheme();
  const toast = useToast();
  const owner = useCurrentOwner();

  const existing = useSpacesStore((s) => (spaceId ? s.getSpaceById(spaceId) : undefined));
  const addSpace = useSpacesStore((s) => s.addSpace);
  const updateSpace = useSpacesStore((s) => s.updateSpace);

  const isEdit = !!spaceId;
  const [name, setName] = useState(existing?.name ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [price, setPrice] = useState(
    existing ? String(existing.pricePerHour) : '4000',
  );
  const [type, setType] = useState<SpaceType>(existing?.type ?? 'covered');
  const [is24h, setIs24h] = useState(existing?.schedule.is24h ?? false);
  const [amenities, setAmenities] = useState<SpaceAmenities>(
    existing?.amenities ?? { ...EMPTY_AMENITIES },
  );
  const [busy, setBusy] = useState(false);

  const toggleAmenity = (key: keyof SpaceAmenities) => {
    setAmenities((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const pricePerHour = Number(price) || 0;
      if (isEdit && spaceId) {
        await updateSpace(spaceId, {
          name,
          address,
          pricePerHour,
          type,
          amenities,
          schedule: existing
            ? { ...existing.schedule, is24h }
            : { open: '00:00', close: '00:00', is24h },
        });
        toast.show('Espacio actualizado', 'success');
      } else {
        await addSpace({
          ownerId: owner.id,
          name: name || 'Espacio sin nombre',
          address: address || 'Direccion pendiente',
          coordinates: { latitude: 6.2098, longitude: -75.5709 },
          type,
          status: 'available',
          pricePerHour,
          totalSlots: 10,
          availableSlots: 10,
          amenities,
          photos: [],
          schedule: { open: '07:00', close: '21:00', is24h },
        });
        toast.show('Espacio creado', 'success');
      }
      navigation.goBack();
    } catch {
      toast.show('No se pudo guardar', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <Text variant="display" style={{ textTransform: 'uppercase' }}>
        {isEdit ? `Editar espacio${existing ? ' · ' + existing.name : ''}` : 'Nuevo espacio'}
      </Text>

      <View
        style={{
          marginTop: theme.spacing.lg,
          height: 110,
          borderRadius: theme.radii.lg,
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: theme.colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        <Ionicons name="camera-outline" size={22} color={theme.colors.textTertiary} />
        <Text variant="caption" style={{ color: theme.colors.textTertiary, fontWeight: '700' }}>
          Agregar fotos
        </Text>
      </View>

      <Card style={{ marginTop: theme.spacing.lg, gap: theme.spacing.md }}>
        <Input label="Nombre" autoCapitalize="words" value={name} onChangeText={setName} />
        <Input
          label="Direccion"
          autoCapitalize="words"
          autoCorrect={false}
          autoComplete="street-address"
          textContentType="fullStreetAddress"
          value={address}
          onChangeText={setAddress}
        />
        <Input
          label="Precio por hora (COP)"
          keyboardType="number-pad"
          maxLength={7}
          value={price}
          onChangeText={(t) => setPrice(t.replace(/\D/g, ''))}
        />
      </Card>

      <Text
        variant="overline"
        style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
      >
        Tipo de espacio
      </Text>
      <SegmentedControl options={TYPE_OPTIONS} value={type} onChange={setType} />

      <Card
        style={{
          marginTop: theme.spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View>
          <Text variant="bodyStrong">Abierto 24 horas</Text>
          <Text variant="caption" style={{ color: theme.colors.textSecondary, marginTop: 2 }}>
            Sin restriccion de horario
          </Text>
        </View>
        <Switch value={is24h} onValueChange={setIs24h} accessibilityLabel="Abierto 24 horas" />
      </Card>

      <Text
        variant="overline"
        style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
      >
        Comodidades
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {AMENITY_KEYS.map((key) => (
          <Chip
            key={key}
            label={AMENITY_LABELS[key]}
            selected={amenities[key]}
            onPress={() => toggleAmenity(key)}
          />
        ))}
      </View>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        <Button label={busy ? 'Guardando...' : 'Guardar cambios'} onPress={save} />
        <Button label="Cancelar" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </ScreenContainer>
  );
}
