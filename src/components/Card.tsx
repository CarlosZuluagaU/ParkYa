import React from 'react';
import { Pressable, StyleProp, View, ViewProps, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import type { ElevationLevel } from '../theme';

export interface CardProps extends ViewProps {
  elevation?: ElevationLevel;
  padded?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Card({
  elevation = 'sm',
  padded = true,
  onPress,
  style,
  children,
  ...rest
}: CardProps) {
  const theme = useTheme();

  const base: ViewStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    borderWidth: theme.scheme === 'dark' ? 1 : 0,
    borderColor: theme.colors.border,
    padding: padded ? theme.spacing.lg : 0,
  };

  const content = (
    <View {...rest} style={[base, theme.shadow(elevation), style]}>
      {children}
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
      {content}
    </Pressable>
  );
}
