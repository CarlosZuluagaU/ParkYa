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

  // Los hijos viven en un View interno (para el padding), asi que las props que
  // ordenan el contenido deben aplicarse ahi y no en la superficie externa.
  const { alignItems, justifyContent, gap, rowGap, columnGap, ...outer } =
    StyleSheet.flatten(style) ?? {};
  const content = (
    <View
      style={[
        padded ? { padding: theme.spacing.lg } : undefined,
        { alignItems, justifyContent, gap, rowGap, columnGap },
      ]}
    >
      {children}
    </View>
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
          outer,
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
        outer,
      ]}
    >
      {content}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', borderWidth: 1 },
});
