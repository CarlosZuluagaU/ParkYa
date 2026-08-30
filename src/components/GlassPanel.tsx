import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';

import { useTheme } from '../theme';

export interface GlassPanelProps {
  children: React.ReactNode;
  intensity?: number;
  padded?: boolean;
  style?: ViewStyle;
}

/**
 * Superficie glassmorphism (expo-blur) para paneles clave:
 * resumen de precio en Reserve, overlay de ActiveSession.
 */
export function GlassPanel({
  children,
  intensity = 40,
  padded = true,
  style,
}: GlassPanelProps) {
  const theme = useTheme();
  const tint = theme.scheme === 'dark' ? 'dark' : 'light';

  const content = (
    <View style={padded ? { padding: theme.spacing.lg } : undefined}>{children}</View>
  );

  // Android: BlurView es menos fiable -> fallback a superficie translucida.
  if (Platform.OS === 'android') {
    return (
      <View
        style={[
          styles.base,
          {
            backgroundColor: theme.colors.glass,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.lg,
          },
          theme.shadow('md'),
          style,
        ]}
      >
        {content}
      </View>
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint={tint}
      style={[
        styles.base,
        { borderColor: theme.colors.border, borderRadius: theme.radii.lg },
        theme.shadow('md'),
        style,
      ]}
    >
      {content}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', borderWidth: 1 },
});
