import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { screenPaddingX } from '../theme/spacing';
import { GlowBackground } from './GlowBackground';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  glow?: boolean | 'subtle' | 'hero';
  edges?: Edge[];
  contentStyle?: ViewStyle;
  style?: ViewStyle;
}

export function ScreenContainer({
  children,
  scroll = false,
  padded = true,
  glow = false,
  edges = ['top', 'bottom'],
  contentStyle,
  style,
}: ScreenContainerProps) {
  const theme = useTheme();

  const inner: ViewStyle = {
    flexGrow: 1,
    paddingHorizontal: padded ? screenPaddingX : 0,
    paddingVertical: padded ? theme.spacing.lg : 0,
  };

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.flex, { backgroundColor: theme.colors.background }, style]}
    >
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      {glow ? (
        <GlowBackground intensity={glow === true ? 'normal' : glow} />
      ) : null}
      {scroll ? (
        <ScrollView
          contentContainerStyle={[inner, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[inner, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
