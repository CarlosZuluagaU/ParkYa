import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { formatCOP } from '../utils/currency';
import { Text } from './Text';

export interface PriceTagProps {
  value: number;
  unit?: string; // "/hora", "/dia"
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  style?: ViewStyle;
}

export function PriceTag({ value, unit, size = 'md', color, style }: PriceTagProps) {
  const theme = useTheme();
  const fontSize = size === 'lg' ? 28 : size === 'sm' ? 16 : 22;
  const priceColor = color ?? theme.colors.text;

  return (
    <View style={[styles.row, style]}>
      <Text
        variant="price"
        style={{ fontSize, color: priceColor }}
        accessibilityLabel={`${formatCOP(value)}${unit ? ' ' + unit : ''}`}
      >
        {formatCOP(value)}
      </Text>
      {unit ? (
        <Text
          variant="caption"
          style={{ color: theme.colors.textTertiary, marginLeft: 4 }}
        >
          {unit}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline' },
});
