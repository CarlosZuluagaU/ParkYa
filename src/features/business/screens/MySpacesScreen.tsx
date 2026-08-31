import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  ListItem,
  PriceTag,
  ScreenContainer,
  StatusDot,
  Text,
} from '../../../components';
import { useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { SPACE_TYPE_LABELS } from '../../../types';
import { useCurrentOwner } from '../useCurrentOwner';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function MySpacesScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const owner = useCurrentOwner();
  const spaces = useSpacesStore(useShallow((s) => s.getSpacesByOwner(owner.id)));
  const toggleStatus = useSpacesStore((s) => s.toggleStatus);

  return (
    <ScreenContainer scroll>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Text variant="display">Mis espacios</Text>
      </View>

      <View style={{ marginTop: theme.spacing.md }}>
        <Button
          label="+ Nuevo espacio"
          variant="secondary"
          onPress={() => navigation.navigate('EditSpace', {})}
        />
      </View>

      {spaces.length === 0 ? (
        <EmptyState
          title="Aun no tienes espacios"
          message="Crea tu primer espacio para empezar a recibir reservas."
          ctaLabel="Crear espacio"
          onCtaPress={() => navigation.navigate('EditSpace', {})}
        />
      ) : (
        <Card
          padded={false}
          style={{ marginTop: theme.spacing.lg, paddingHorizontal: theme.spacing.lg }}
        >
          {spaces.map((sp, i) => (
            <View key={sp.id}>
              {i > 0 ? <Divider /> : null}
              <ListItem
                title={sp.name}
                subtitle={`${SPACE_TYPE_LABELS[sp.type]} - ${sp.availableSlots}/${sp.totalSlots} cupos`}
                trailing={<PriceTag value={sp.pricePerHour} size="sm" />}
                onPress={() => navigation.navigate('EditSpace', { spaceId: sp.id })}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: theme.spacing.md }}>
                <StatusDot status={sp.status} />
                <Text
                  variant="caption"
                  onPress={() => toggleStatus(sp.id)}
                  style={{ color: theme.colors.primary }}
                >
                  {sp.status === 'disabled' ? 'Habilitar' : 'Inhabilitar'}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}
