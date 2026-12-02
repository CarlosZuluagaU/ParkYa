import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
  /** Solo con `scroll`: permite pausar el scroll (p. ej. mientras se arrastra un mapa). */
  scrollEnabled?: boolean;
  padded?: boolean;
  glow?: boolean | 'subtle' | 'hero';
  edges?: Edge[];
  contentStyle?: ViewStyle;
  style?: ViewStyle;
}

export function ScreenContainer({
  children,
  scroll = false,
  scrollEnabled = true,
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
      {/* En iOS el teclado tapa el contenido si no se compensa; en Android basta con montarlo. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={[inner, contentStyle]}
            scrollEnabled={scrollEnabled}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[inner, contentStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
