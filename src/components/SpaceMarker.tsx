import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import type { SpaceStatus } from '../types';
import { formatCOPNumber } from '../utils/currency';
import { Text } from './Text';

export interface SpaceMarkerProps {
  status: SpaceStatus;
  pricePerHour?: number;
  selected?: boolean;
}

function markerColor(theme: ReturnType<typeof useTheme>, status: SpaceStatus): string {
  switch (status) {
    case 'available':
      return theme.colors.mapMarkerAvailable;
    case 'reserved':
      return theme.colors.mapMarkerReserved;
    case 'occupied':
      return theme.colors.mapMarkerOccupied;
    default:
      return theme.colors.mapMarkerDisabled;
  }
}

/**
 * Pin custom para <Marker>. Uso:
 *   <Marker coordinate={...}><SpaceMarker status={s.status} pricePerHour={s.pricePerHour} /></Marker>
 */
export function SpaceMarker({ status, pricePerHour, selected }: SpaceMarkerProps) {
  const theme = useTheme();
  const bg = markerColor(theme, status);

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: bg,
            borderColor: theme.colors.surface,
            transform: [{ scale: selected ? 1.12 : 1 }],
          },
        ]}
      >
        <Text variant="overline" style={{ color: theme.colors.onPrimary }}>
          {pricePerHour != null ? `$${formatCOPNumber(pricePerHour)}` : ' '}
        </Text>
      </View>
      <View style={[styles.pointer, { borderTopColor: bg }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  bubble: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 2,
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
});
