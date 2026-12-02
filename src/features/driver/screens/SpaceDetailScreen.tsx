import React from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Button,
  Card,
  EmptyState,
  IconButton,
  MiniMap,
  PriceTag,
  ScreenContainer,
  StatusDot,
  Text,
} from '../../../components';
import { useFavoritesStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { screenPaddingX } from '../../../theme/spacing';
import { AMENITY_LABELS, SPACE_TYPE_LABELS, type SpaceAmenities } from '../../../types';
import { formatCOP } from '../../../utils/currency';
import { openDirections } from '../../../utils/geo';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'SpaceDetail'>;
type Rt = RouteProp<RootStackParamList, 'SpaceDetail'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const AMENITY_ICONS: Record<keyof SpaceAmenities, IoniconName> = {
  covered: 'umbrella-outline',
  security247: 'shield-checkmark-outline',
  cctv: 'videocam-outline',
  evCharger: 'flash-outline',
  carWash: 'water-outline',
  disabledAccess: 'accessibility-outline',
};

function Stat({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <Card elevation="sm" style={{ flex: 1, padding: theme.spacing.md }}>
      <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
        {label}
      </Text>
      <Text variant="bodyStrong" numberOfLines={1} style={{ marginTop: 4 }}>
        {value}
      </Text>
    </Card>
  );
}

export function SpaceDetailScreen() {
  const navigation = useNavigation<Nav>();
  const { spaceId } = useRoute<Rt>().params;
  const theme = useTheme();
  const space = useSpacesStore((s) => s.getSpaceById(spaceId));
  const favIds = useFavoritesStore((s) => s.spaceIds);
  const toggleFavorite = useFavoritesStore((s) => s.toggle);
  const isFavorite = favIds.includes(spaceId);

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

  const activeAmenities = (
    Object.keys(space.amenities) as Array<keyof SpaceAmenities>
  ).filter((k) => space.amenities[k]);
  const canReserve = space.status === 'available' && space.availableSlots > 0;

  return (
    <ScreenContainer padded={false} glow="subtle">
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
          showsVerticalScrollIndicator={false}
        >
          <View>
            {space.photos[0] ? (
              <Image source={{ uri: space.photos[0] }} style={styles.hero} />
            ) : (
              <View
                style={[
                  styles.hero,
                  styles.heroFallback,
                  { backgroundColor: theme.colors.surfaceAlt },
                ]}
              >
                <Ionicons
                  name="image-outline"
                  size={40}
                  color={theme.colors.textTertiary}
                />
              </View>
            )}
            <View style={[styles.backBtn, { top: theme.spacing.sm }]}>
              <IconButton
                accessibilityLabel="Volver"
                onPress={() => navigation.goBack()}
                style={{ backgroundColor: 'rgba(4,15,15,0.55)' }}
                elevation="none"
              >
                <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
              </IconButton>
            </View>
            <View style={[styles.favBtn, { top: theme.spacing.sm }]}>
              <IconButton
                accessibilityLabel={
                  isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'
                }
                onPress={() => toggleFavorite(spaceId)}
                style={{ backgroundColor: 'rgba(4,15,15,0.55)' }}
                elevation="none"
              >
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isFavorite ? theme.colors.danger : '#FFFFFF'}
                />
              </IconButton>
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.titleRow}>
              <Text variant="title" style={{ flex: 1 }}>
                {space.name}
              </Text>
              <StatusDot status={space.status} />
            </View>

            <View style={styles.iconRow}>
              <Ionicons
                name="location-outline"
                size={16}
                color={theme.colors.textTertiary}
              />
              <Text
                variant="caption"
                style={{ color: theme.colors.textSecondary, flex: 1 }}
              >
                {space.address}
              </Text>
            </View>

            <MiniMap
              coordinates={space.coordinates}
              status={space.status}
              pricePerHour={space.pricePerHour}
              onPress={() => openDirections(space.coordinates)}
              style={{ marginTop: theme.spacing.sm }}
            />

            {space.rating != null ? (
              <View style={styles.iconRow}>
                <Ionicons name="star" size={16} color={theme.colors.accent} />
                <Text variant="bodyStrong">{space.rating.toFixed(1)}</Text>
                <Text variant="caption" style={{ color: theme.colors.textTertiary }}>
                  ({space.reviewsCount ?? 0} resenas)
                </Text>
              </View>
            ) : null}

            <View style={styles.statsRow}>
              <Stat label="Tipo" value={SPACE_TYPE_LABELS[space.type]} />
              <Stat
                label="Cupos"
                value={`${space.availableSlots}/${space.totalSlots}`}
              />
              <Stat
                label="Horario"
                value={
                  space.schedule.is24h
                    ? '24 h'
                    : `${space.schedule.open}-${space.schedule.close}`
                }
              />
            </View>

            {space.description ? (
              <View style={styles.section}>
                <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
                  Descripcion
                </Text>
                <Text
                  variant="body"
                  style={{ color: theme.colors.textSecondary, marginTop: 6 }}
                >
                  {space.description}
                </Text>
              </View>
            ) : null}

            {activeAmenities.length > 0 ? (
              <View style={styles.section}>
                <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
                  Servicios
                </Text>
                <View style={styles.chips}>
                  {activeAmenities.map((key) => (
                    <View
                      key={key}
                      style={[
                        styles.amenity,
                        {
                          backgroundColor: theme.colors.surfaceAlt,
                          borderRadius: theme.radii.pill,
                        },
                      ]}
                    >
                      <Ionicons
                        name={AMENITY_ICONS[key]}
                        size={14}
                        color={theme.colors.primary}
                      />
                      <Text
                        variant="caption"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        {AMENITY_LABELS[key]}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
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
            <PriceTag value={space.pricePerHour} unit="/hora" />
            {space.pricePerDay ? (
              <Text variant="caption" style={{ color: theme.colors.textTertiary }}>
                {formatCOP(space.pricePerDay)} /dia
              </Text>
            ) : null}
          </View>
          <View style={{ flex: 1 }}>
            <Button
              label={canReserve ? 'Reservar espacio' : 'No disponible'}
              disabled={!canReserve}
              onPress={() => navigation.navigate('Reserve', { spaceId })}
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 240 },
  heroFallback: { alignItems: 'center', justifyContent: 'center' },
  backBtn: { position: 'absolute', left: screenPaddingX },
  favBtn: { position: 'absolute', right: screenPaddingX },
  body: { paddingHorizontal: screenPaddingX, paddingTop: 16, gap: 12 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  section: { marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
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
