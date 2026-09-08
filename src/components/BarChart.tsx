import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

export interface BarChartDatum {
  label: string;
  value: number; // 0-1, ya normalizado contra el maximo del set
  highlight?: boolean;
}

export interface BarChartProps {
  data: BarChartDatum[];
  height?: number;
  style?: ViewStyle;
}

/** Barras semanales simples, como el resumen de Ingresos. */
export function BarChart({ data, height = 120, style }: BarChartProps) {
  const theme = useTheme();

  return (
    <View style={[styles.row, { height: height + 24 }, style]}>
      {data.map((d, i) => (
        <View key={i} style={styles.col}>
          <View style={{ flex: 1, justifyContent: 'flex-end', width: '100%' }}>
            <View
              style={[
                styles.bar,
                {
                  height: `${Math.max(4, Math.round(d.value * 100))}%`,
                  backgroundColor: d.highlight ? theme.colors.primary : theme.colors.border,
                },
              ]}
            />
          </View>
          <Text
            variant="caption"
            style={{ color: theme.colors.textTertiary, marginTop: 8, fontSize: 10.5 }}
          >
            {d.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  col: { flex: 1, alignItems: 'center' },
  bar: { width: '100%', borderRadius: 6 },
});
