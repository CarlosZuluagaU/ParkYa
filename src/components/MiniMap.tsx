import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme';
import type { Coordinates, SpaceStatus } from '../types';
import { SpaceMarker } from './SpaceMarker';
import { Text } from './Text';

export interface MiniMapProps {
  coordinates: Coordinates;
  status: SpaceStatus;
  pricePerHour?: number;
  height?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Vista previa estatica del mapa (no interactiva: sin scroll/zoom/rotacion)
 * para mostrar la ubicacion de un espacio dentro de otra pantalla. `onPress`
 * se usa tipicamente para abrir la app de mapas nativa con la ruta.
 */
export function MiniMap({
  coordinates,
  status,
  pricePerHour,
  height = 140,
  onPress,
  style,
}: MiniMapProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.wrap,
        {
          height,
          borderRadius: theme.radii.lg,
          borderWidth: theme.scheme === 'dark' ? 1 : 0,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
        theme.shadow('sm'),
        style,
      ]}
    >
      <MapView
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          ...coordinates,
          latitudeDelta: 0.006,
          longitudeDelta: 0.006,
        }}
        scrollEnabled={false}
        zoomEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
        toolbarEnabled={false}
        liteMode
        pointerEvents="none"
      >
        <Marker coordinate={coordinates} anchor={{ x: 0.5, y: 1 }} tracksViewChanges={false}>
          <SpaceMarker status={status} pricePerHour={pricePerHour} />
        </Marker>
      </MapView>

      {onPress ? (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.pill,
            },
            theme.shadow('sm'),
          ]}
        >
          <Ionicons name="navigate" size={14} color={theme.colors.primary} />
          <Text variant="caption" style={{ color: theme.colors.primary, fontWeight: '700' }}>
            Como llegar
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', overflow: 'hidden' },
  badge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
