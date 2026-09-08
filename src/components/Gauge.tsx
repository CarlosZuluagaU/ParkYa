import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '../theme';
import { Text } from './Text';

export interface GaugeProps {
  /** 0-100 */
  percent: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

/** Donut de ocupacion, como el gauge circular del Panel de Negocios. */
export function Gauge({ percent, label, size = 104, strokeWidth = 10, color }: GaugeProps) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const tint = color ?? theme.colors.primary;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={tint}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          fill="none"
        />
      </Svg>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { alignItems: 'center', justifyContent: 'center' },
        ]}
      >
        <Text variant="heading">{Math.round(clamped)}%</Text>
        {label ? (
          <Text
            variant="overline"
            style={{ color: theme.colors.textTertiary, marginTop: 2, fontSize: 9.5 }}
          >
            {label}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
