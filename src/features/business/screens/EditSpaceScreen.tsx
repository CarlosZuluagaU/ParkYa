import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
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
  LocationPickerMap,
  ScreenContainer,
  SegmentedControl,
  Switch,
  Text,
  useToast,
  type SegmentOption,
} from '../../../components';
import { useLocation } from '../../../hooks/useLocation';
import { DEFAULT_MAP_REGION } from '../../../services/mock/spaces.mock';
import { useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import {
  AMENITY_LABELS,
  EMPTY_AMENITIES,
  SPACE_TYPE_LABELS,
  type Coordinates,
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

const DEFAULT_PIN: Coordinates = {
  latitude: DEFAULT_MAP_REGION.latitude,
  longitude: DEFAULT_MAP_REGION.longitude,
};

/** "Cl. 49 #50-25, Rionegro" a partir del geocodificador del sistema (sin API key). */
async function addressFor(c: Coordinates): Promise<string | null> {
  try {
    const [r] = await Location.reverseGeocodeAsync(c);
    if (!r) return null;
    if (r.formattedAddress) return r.formattedAddress;
    const street = [r.street, r.streetNumber].filter(Boolean).join(' ');
    const parts = [street || r.name, r.district, r.city].filter(Boolean);
    return parts.length ? parts.join(', ') : null;
  } catch {
    return null;
  }
}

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
  const [slots, setSlots] = useState(existing ? String(existing.totalSlots) : '10');

  // --- Ubicacion del parqueadero ---
  const { coords: myCoords, permission, loading: locating, request: requestLocation } =
    useLocation(!isEdit);
  const [pin, setPin] = useState<Coordinates>(existing?.coordinates ?? DEFAULT_PIN);
  // Un espacio nuevo arranca siguiendo la ubicacion del usuario hasta que mueva el pin.
  const [followMe, setFollowMe] = useState(!isEdit);
  const [mapTouching, setMapTouching] = useState(false);
  // La direccion solo se autocompleta si el usuario no la escribio a mano.
  const addressIsAuto = useRef(!existing?.address);
  const geocodeSeq = useRef(0);

  const autofillAddress = useCallback(async (c: Coordinates) => {
    if (!addressIsAuto.current) return;
    const seq = ++geocodeSeq.current;
    const found = await addressFor(c);
    if (found && seq === geocodeSeq.current && addressIsAuto.current) setAddress(found);
  }, []);

  useEffect(() => {
    if (!followMe || !myCoords) return;
    setPin(myCoords);
    void autofillAddress(myCoords);
  }, [followMe, myCoords, autofillAddress]);

  const onPickOnMap = (c: Coordinates) => {
    setFollowMe(false);
    setPin(c);
    void autofillAddress(c);
  };

  const useMyLocation = async () => {
    setFollowMe(true);
    // Siempre pide una lectura nueva: el usuario pudo haberse movido.
    const c = await requestLocation();
    if (c) {
      setPin(c);
      void autofillAddress(c);
    } else {
      toast.show('No se pudo obtener tu ubicacion. Toca el mapa para ubicar el pin.', 'error');
    }
  };

  const toggleAmenity = (key: keyof SpaceAmenities) => {
    setAmenities((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const pricePerHour = Number(price) || 0;
      const totalSlots = Math.max(1, Number(slots) || 1);
      if (isEdit && spaceId) {
        await updateSpace(spaceId, {
          name,
          address,
          coordinates: pin,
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
          coordinates: pin,
          type,
          status: 'available',
          pricePerHour,
          totalSlots,
          availableSlots: totalSlots,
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
    <ScreenContainer scroll scrollEnabled={!mapTouching}>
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
          onChangeText={(t) => {
            addressIsAuto.current = t.trim().length === 0;
            setAddress(t);
          }}
        />
        <Input
          label="Precio por hora (COP)"
          keyboardType="number-pad"
          maxLength={7}
          value={price}
          onChangeText={(t) => setPrice(t.replace(/\D/g, ''))}
        />
        {!isEdit ? (
          <Input
            label="Cupos disponibles"
            keyboardType="number-pad"
            maxLength={4}
            value={slots}
            onChangeText={(t) => setSlots(t.replace(/\D/g, ''))}
          />
        ) : null}
      </Card>

      <Text
        variant="overline"
        style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
      >
        Ubicacion en el mapa
      </Text>
      <LocationPickerMap
        value={pin}
        onChange={onPickOnMap}
        userLocation={permission === 'granted' ? myCoords : null}
        onInteractionChange={setMapTouching}
      />
      <Text variant="caption" style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}>
        Toca el mapa o arrastra el pin para ubicar el parqueadero.
        {'  '}({pin.latitude.toFixed(5)}, {pin.longitude.toFixed(5)})
      </Text>
      {permission === 'denied' ? (
        <Text variant="caption" style={{ color: theme.colors.danger, marginTop: 4 }}>
          Sin permiso de ubicacion: activalo en Ajustes para usar tu posicion actual.
        </Text>
      ) : null}
      <View style={{ marginTop: theme.spacing.sm }}>
        <Button
          label={locating ? 'Buscando tu ubicacion...' : 'Usar mi ubicacion actual'}
          variant="secondary"
          onPress={useMyLocation}
        />
      </View>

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
