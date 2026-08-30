import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../theme';

export interface GlowBackgroundProps {
  /** Intensidad de los blobs. */
  intensity?: 'subtle' | 'normal' | 'hero';
  style?: ViewStyle;
}

/**
 * Blobs difuminados verde/dorado para fondos hero (Welcome, Dashboard).
 * Se usa detras del contenido con `position: absolute` (lo hace ScreenContainer).
 */
export function GlowBackground({ intensity = 'normal', style }: GlowBackgroundProps) {
  const theme = useTheme();
  const opacity = intensity === 'hero' ? 1 : intensity === 'subtle' ? 0.5 : 0.8;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surfaceAlt]}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: theme.colors.glowGreen,
            top: -80,
            left: -60,
            opacity,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: theme.colors.glowGold,
            width: 220,
            height: 220,
            bottom: -60,
            right: -50,
            opacity,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 999,
    // El desenfoque real se logra con el gran borderRadius + baja opacidad;
    // sobre iOS/Android esto rinde mejor que un BlurView a pantalla completa.
  },
});
