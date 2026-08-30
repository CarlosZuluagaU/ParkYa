import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { Card } from './Card';
import { Text } from './Text';

export interface KpiStatCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: 'up' | 'down' | 'flat';
  icon?: React.ReactNode;
  glow?: boolean;
  style?: ViewStyle;
}

export function KpiStatCard({
  label,
  value,
  delta,
  deltaTone = 'flat',
  icon,
  glow = true,
  style,
}: KpiStatCardProps) {
  const theme = useTheme();
  const deltaColor =
    deltaTone === 'up'
      ? theme.colors.success
      : deltaTone === 'down'
        ? theme.colors.danger
        : theme.colors.textTertiary;

  return (
    <Card elevation="sm" style={[styles.card, style]}>
      {glow ? (
        <View
          pointerEvents="none"
          style={[
            styles.glow,
            { backgroundColor: theme.colors.glowGreen, borderRadius: theme.radii.lg },
          ]}
        />
      ) : null}
      <View style={styles.headRow}>
        <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
          {label}
        </Text>
        {icon}
      </View>
      <Text variant="display" style={{ marginTop: theme.spacing.xs }}>
        {value}
      </Text>
      {delta ? (
        <Text variant="caption" style={{ color: deltaColor, marginTop: 2 }}>
          {delta}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', minWidth: 150, flex: 1 },
  glow: {
    position: 'absolute',
    width: 120,
    height: 120,
    top: -50,
    right: -40,
    opacity: 0.7,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
