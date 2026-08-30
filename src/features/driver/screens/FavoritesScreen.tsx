import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Card,
  Divider,
  EmptyState,
  IconButton,
  ListItem,
  PriceTag,
  ScreenContainer,
  StatusDot,
  Text,
} from '../../../components';
import { useFavoritesStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function FavoritesScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();

  const spaces = useSpacesStore((s) => s.spaces);
  const favIds = useFavoritesStore((s) => s.spaceIds);
  const toggle = useFavoritesStore((s) => s.toggle);

  const favorites = useMemo(
    () =>
      favIds
        .map((id) => spaces.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => s != null),
    [favIds, spaces],
  );

  return (
    <ScreenContainer scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconButton accessibilityLabel="Volver" onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
        </IconButton>
        <Text variant="title">Favoritos</Text>
      </View>

      {favorites.length === 0 ? (
        <EmptyState
          title="Sin favoritos"
          message="Toca el corazon en un espacio para guardarlo aqui."
          ctaLabel="Buscar espacios"
          onCtaPress={() => navigation.navigate('DriverTabs')}
        />
      ) : (
        <Card
          padded={false}
          style={{ marginTop: theme.spacing.lg, paddingHorizontal: theme.spacing.lg }}
        >
          {favorites.map((sp, i) => (
            <View key={sp.id}>
              {i > 0 ? <Divider /> : null}
              <ListItem
                title={sp.name}
                subtitle={sp.address}
                trailing={
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                    <PriceTag value={sp.pricePerHour} size="sm" />
                    <Ionicons
                      name="heart"
                      size={20}
                      color={theme.colors.danger}
                      onPress={() => toggle(sp.id)}
                    />
                  </View>
                }
                onPress={() => navigation.navigate('SpaceDetail', { spaceId: sp.id })}
              />
              <View style={{ paddingBottom: theme.spacing.sm }}>
                <StatusDot status={sp.status} />
              </View>
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}
