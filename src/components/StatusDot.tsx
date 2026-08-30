import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import type { Theme } from '../theme';
import {
  RESERVATION_STATUS_LABELS,
  type ReservationStatus,
  type SpaceStatus,
} from '../types';
import { Text } from './Text';

type AnyStatus = SpaceStatus | ReservationStatus;

const SPACE_STATUS_LABELS: Record<SpaceStatus, string> = {
  available: 'Disponible',
  occupied: 'Ocupado',
  reserved: 'Reservado',
  disabled: 'Inhabilitado',
};

/** Mapeo status -> token de color del tema (seccion 5 del brief). */
export function statusColor(theme: Theme, status: AnyStatus): string {
  switch (status) {
    case 'available':
    case 'confirmed':
    case 'active':
    case 'completed':
      return theme.colors.success;
    case 'reserved':
    case 'pending':
      return theme.colors.warning;
    case 'occupied':
    case 'cancelled':
    case 'expired':
      return theme.colors.danger;
    case 'disabled':
    default:
      return theme.colors.textTertiary;
  }
}

export function statusLabel(status: AnyStatus): string {
  return (
    (SPACE_STATUS_LABELS as Record<string, string>)[status] ??
    (RESERVATION_STATUS_LABELS as Record<string, string>)[status] ??
    status
  );
}

export interface StatusDotProps {
  status: AnyStatus;
  showLabel?: boolean;
  size?: number;
  style?: ViewStyle;
}

export function StatusDot({ status, showLabel = true, size = 8, style }: StatusDotProps) {
  const theme = useTheme();
  const color = statusColor(theme, status);
  return (
    <View style={[styles.row, style]}>
      <View
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }}
      />
      {showLabel ? (
        <Text variant="caption" style={{ color: theme.colors.textSecondary, marginLeft: 6 }}>
          {statusLabel(status)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
