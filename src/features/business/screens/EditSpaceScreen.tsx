import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Button,
  Card,
  Input,
  ScreenContainer,
  Text,
  useToast,
} from '../../../components';
import { useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { EMPTY_AMENITIES } from '../../../types';
import { useCurrentOwner } from '../useCurrentOwner';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EditSpace'>;
type Rt = RouteProp<RootStackParamList, 'EditSpace'>;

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
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const pricePerHour = Number(price) || 0;
      if (isEdit && spaceId) {
        await updateSpace(spaceId, { name, address, pricePerHour });
        toast.show('Espacio actualizado', 'success');
      } else {
        await addSpace({
          ownerId: owner.id,
          name: name || 'Espacio sin nombre',
          address: address || 'Direccion pendiente',
          coordinates: { latitude: 6.2098, longitude: -75.5709 },
          type: 'covered',
          status: 'available',
          pricePerHour,
          totalSlots: 10,
          availableSlots: 10,
          amenities: { ...EMPTY_AMENITIES },
          photos: [],
          schedule: { open: '07:00', close: '21:00', is24h: false },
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
      <Text variant="display">{isEdit ? 'Editar espacio' : 'Nuevo espacio'}</Text>
      <Text variant="body" style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}>
        Placeholder del formulario. La version final cubrira todos los campos de
        `Space` (tipo, horario, amenities, fotos, cupos). Guardar ya escribe en
        `useSpacesStore`, asi que el cambio se ve al instante en Buscar.
      </Text>

      <Card style={{ marginTop: theme.spacing.lg, gap: theme.spacing.md }}>
        <Input label="Nombre" value={name} onChangeText={setName} />
        <Input label="Direccion" value={address} onChangeText={setAddress} />
        <Input
          label="Precio por hora (COP)"
          keyboardType="number-pad"
          value={price}
          onChangeText={setPrice}
        />
      </Card>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        <Button label={busy ? 'Guardando...' : 'Guardar'} onPress={save} />
        <Button label="Cancelar" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </ScreenContainer>
  );
}
