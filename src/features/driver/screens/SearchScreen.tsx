import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { LeafletMap } from '../../../components/LeafletMap';

import {
  Card,
  Chip,
  EmptyState,
  Input,
  PriceTag,
  StatusDot,
  Text,
} from '../../../components';
import { useLocation } from '../../../hooks/useLocation';
import { useFavoritesStore, useSearchStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { SPACE_TYPE_LABELS, type Space, type SpaceType } from '../../../types';
import { formatDistance, haversineDistanceKm } from '../../../utils/geo';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Result {
  space: Space;
  distanceKm: number | null;
}

const TYPE_OPTIONS = Object.entries(SPACE_TYPE_LABELS) as [SpaceType, string][];

export function SearchScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const spaces = useSpacesStore((s) => s.spaces);
  const filters = useSearchStore((s) => s.filters);
  const query = useSearchStore((s) => s.query);
  const region = useSearchStore((s) => s.region);
  const setQuery = useSearchStore((s) => s.setQuery);
  const setRegion = useSearchStore((s) => s.setRegion);
  const setFilters = useSearchStore((s) => s.setFilters);
  const toggleType = useSearchStore((s) => s.toggleType);
  const favIds = useFavoritesStore((s) => s.spaceIds);
  const toggleFavorite = useFavoritesStore((s) => s.toggle);

  const { coords, permission, request } = useLocation(true);

  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['14%', '48%', '92%'], []);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // El radio de `filters.radiusKm` no se aplica aca a proposito: la pantalla
  // muestra todas las coincidencias y solo las ordena por cercania, para que
  // siga siendo util aunque el dispositivo este lejos de los datos mock.
  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    return spaces
      .filter((s) => {
        if (filters.onlyAvailable && s.status !== 'available') return false;
        if (filters.types.length > 0 && !filters.types.includes(s.type)) return false;
        if (filters.maxPricePerHour != null && s.pricePerHour > filters.maxPricePerHour) {
          return false;
        }
        if (
          filters.amenities.length > 0 &&
          !filters.amenities.every((a) => s.amenities[a])
        ) {
          return false;
        }
        if (q && !`${s.name} ${s.address}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((space) => ({
        space,
        distanceKm: coords ? haversineDistanceKm(coords, space.coordinates) : null,
      }))
      .sort((a, b) => {
        if (a.distanceKm != null && b.distanceKm != null) {
          return a.distanceKm - b.distanceKm;
        }
        return a.space.pricePerHour - b.space.pricePerHour;
      });
  }, [spaces, filters, query, coords]);

  const mapSpaces = useMemo(() => results.map((r) => r.space), [results]);

  // El espacio elegido en el mapa va de primero en la lista. No se usa
  // scrollToIndex: @gorhom/bottom-sheet bloquea el scroll de la lista mientras
  // el panel no esta en su punto mas alto, y alli taparia el mapa.
  const listData = useMemo(() => {
    const idx = selectedId ? results.findIndex((r) => r.space.id === selectedId) : -1;
    if (idx <= 0) return results;
    return [results[idx], ...results.slice(0, idx), ...results.slice(idx + 1)];
  }, [results, selectedId]);

  const listRef = useRef<React.ComponentRef<typeof BottomSheetFlatList<Result>>>(null);

  const focusSpace = useCallback((space: Space) => {
    setSelectedId(space.id);
    sheetRef.current?.snapToIndex(1);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Result }) => {
      const selected = selectedId === item.space.id;
      return (
        <Card
          onPress={() =>
            navigation.navigate('SpaceDetail', { spaceId: item.space.id })
          }
          elevation={selected ? 'md' : 'sm'}
          style={{
            marginBottom: theme.spacing.md,
            borderWidth: selected ? 1.5 : StyleSheet.hairlineWidth,
            borderColor: selected ? theme.colors.primary : theme.colors.border,
          }}
        >
          <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong" numberOfLines={1}>
                {item.space.name}
              </Text>
              <Text
                variant="caption"
                numberOfLines={1}
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                {item.space.address}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  marginTop: theme.spacing.sm,
                }}
              >
                <StatusDot status={item.space.status} />
                <Text variant="caption" style={{ color: theme.colors.textTertiary }}>
                  {item.space.availableSlots}/{item.space.totalSlots} cupos
                </Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <Ionicons
                name={favIds.includes(item.space.id) ? 'heart' : 'heart-outline'}
                size={20}
                color={
                  favIds.includes(item.space.id)
                    ? theme.colors.danger
                    : theme.colors.textTertiary
                }
                onPress={() => toggleFavorite(item.space.id)}
              />
              <PriceTag value={item.space.pricePerHour} unit="/h" size="sm" />
              {item.distanceKm != null ? (
                <Text
                  variant="caption"
                  style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.sm }}
                >
                  {formatDistance(item.distanceKm)}
                </Text>
              ) : null}
            </View>
          </View>
        </Card>
      );
    },
    [navigation, selectedId, theme, favIds, toggleFavorite],
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />

      <LeafletMap
        spaces={mapSpaces}
        initialRegion={region}
        selectedId={selectedId}
        onMarkerPress={(id) => {
          const found = results.find((r) => r.space.id === id);
          if (found) focusSpace(found.space);
        }}
        userLocation={permission === 'granted' ? coords : null}
      />

      <View
        style={[styles.overlay, { top: insets.top + theme.spacing.sm }]}
        pointerEvents="box-none"
      >
        <View
          style={[
            theme.shadow('md'),
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.md,
            },
          ]}
        >
          <Input
            placeholder="Buscar por nombre o direccion"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            leftIcon={
              <Ionicons name="search" size={18} color={theme.colors.textTertiary} />
            }
            rightIcon={
              query ? (
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={theme.colors.textTertiary}
                  onPress={() => setQuery('')}
                />
              ) : undefined
            }
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: theme.spacing.sm }}
          contentContainerStyle={{ gap: theme.spacing.sm, paddingRight: theme.spacing.xl }}
        >
          <Chip
            label="Disponibles"
            selected={filters.onlyAvailable}
            onPress={() => setFilters({ onlyAvailable: !filters.onlyAvailable })}
          />
          {TYPE_OPTIONS.map(([value, label]) => (
            <Chip
              key={value}
              label={label}
              selected={filters.types.includes(value)}
              onPress={() => toggleType(value)}
            />
          ))}
        </ScrollView>
      </View>

      <BottomSheet
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        backgroundStyle={{ backgroundColor: theme.colors.surface }}
        handleIndicatorStyle={{ backgroundColor: theme.colors.textTertiary }}
      >
        <BottomSheetFlatList
          ref={listRef}
          data={listData}
          keyExtractor={(item: Result) => item.space.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.xxl,
          }}
          ListHeaderComponent={
            <View style={{ paddingBottom: theme.spacing.md }}>
              <Text variant="heading">
                {results.length} {results.length === 1 ? 'espacio' : 'espacios'}
              </Text>
              <Text
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                {coords ? 'Ordenados por cercania' : 'Ordenados por precio'}
              </Text>
              {permission === 'denied' ? (
                <Text
                  variant="caption"
                  onPress={() => void request()}
                  style={{ color: theme.colors.primary, marginTop: theme.spacing.sm }}
                >
                  Activar ubicacion para ver distancias
                </Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              title="Sin espacios"
              message="Ajusta los filtros o mueve el mapa para ver mas opciones."
            />
          }
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { position: 'absolute', left: 16, right: 16 },
});
