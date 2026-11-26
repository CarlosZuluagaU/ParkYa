import React, { useMemo } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import WebView from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme';
import type { Coordinates, SpaceStatus } from '../types';
import { BASE_CSS, BASE_JS, LEAFLET_HEAD, num, priceLabel, statusColor } from './leaflet';
import { Text } from './Text';

export interface MiniMapProps {
  coordinates: Coordinates;
  status: SpaceStatus;
  pricePerHour?: number;
  height?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

function buildHtml(c: Coordinates, status: SpaceStatus, price?: number): string {
  const label = JSON.stringify(priceLabel(price) || '&nbsp;');
  const color = JSON.stringify(statusColor(status));
  return `<!DOCTYPE html>
<html><head>${LEAFLET_HEAD}<style>${BASE_CSS}
  .leaflet-control-attribution { font-size: 8px; }
</style></head>
<body><div id="map"></div>
<script>
  ${BASE_JS}
  var map = L.map('map', {
    zoomControl: false, dragging: false, touchZoom: false, doubleClickZoom: false,
    scrollWheelZoom: false, boxZoom: false, keyboard: false, tap: false,
  }).setView([${num(c.latitude)}, ${num(c.longitude)}], 16);
  addTiles(map);
  L.marker([${num(c.latitude)}, ${num(c.longitude)}], { icon: priceIcon(${label}, ${color}), interactive: false }).addTo(map);
  window.addEventListener('resize', function() {
    map.invalidateSize();
    map.setView([${num(c.latitude)}, ${num(c.longitude)}], 16);
  });
</script></body></html>`;
}

/**
 * Vista previa estatica del mapa (no interactiva: sin scroll/zoom/rotacion)
 * para mostrar la ubicacion de un espacio dentro de otra pantalla. `onPress`
 * se usa tipicamente para abrir la app de mapas nativa con la ruta.
 * Usa Leaflet + OpenStreetMap (sin API key, compatible con Expo Go).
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
  const { latitude, longitude } = coordinates;
  const html = useMemo(
    () => buildHtml({ latitude, longitude }, status, pricePerHour),
    [latitude, longitude, status, pricePerHour],
  );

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
      {/* pointerEvents="none": el toque lo recibe el Pressable, no el WebView */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <WebView
          style={StyleSheet.absoluteFill}
          source={{ html }}
          originWhitelist={['*']}
          javaScriptEnabled
          cacheEnabled
          scrollEnabled={false}
          androidLayerType="hardware"
        />
      </View>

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
