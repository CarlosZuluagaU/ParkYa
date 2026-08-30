import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavTheme,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from './src/components';
import { useLoadFonts } from './src/hooks/useLoadFonts';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useSpacesStore } from './src/store';
import { ThemeProvider, useTheme } from './src/theme';

function navigationTheme(theme: ReturnType<typeof useTheme>): NavTheme {
  const base = theme.scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.accent,
    },
  };
}

function Root() {
  const theme = useTheme();
  const loadSpaces = useSpacesStore((s) => s.load);

  useEffect(() => {
    void loadSpaces();
  }, [loadSpaces]);

  return (
    <ToastProvider>
      <NavigationContainer theme={navigationTheme(theme)}>
        <RootNavigator />
      </NavigationContainer>
    </ToastProvider>
  );
}

export default function App() {
  const fontsReady = useLoadFonts();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <BottomSheetModalProvider>
            {fontsReady ? (
              <Root />
            ) : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator />
              </View>
            )}
          </BottomSheetModalProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
