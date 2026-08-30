import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import type { ElevationLevel } from '../theme';

export interface IconButtonProps {
  children: React.ReactNode; // normalmente un <Ionicons />
  onPress?: () => void;
  size?: number;
  variant?: 'surface' | 'primary' | 'ghost';
  elevation?: ElevationLevel;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export function IconButton({
  children,
  onPress,
  size = 44,
  variant = 'surface',
  elevation = 'sm',
  accessibilityLabel,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const bg =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'ghost'
        ? 'transparent'
        : theme.colors.surface;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: theme.radii.pill,
          backgroundColor: bg,
          opacity: pressed ? 0.8 : 1,
        },
        variant !== 'ghost' && theme.shadow(elevation),
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
