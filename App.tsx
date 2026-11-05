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
import { isSupabaseConfigured } from './src/lib/supabase';
import { useAuthStore, useReservationsStore, useSpacesStore } from './src/store';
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
  const restore = useAuthStore((s) => s.restore);
  const ready = useAuthStore((s) => s.ready);

  useEffect(() => {
    void restore();
    // Con backend los espacios se cargan al iniciar sesion (ver `startSync`).
    if (!isSupabaseConfigured) void loadSpaces();
  }, [loadSpaces, restore]);

  // Reservas a las que nadie llego: se vencen y liberan el cupo.
  useEffect(() => {
    const check = () => void useReservationsStore.getState().expireStale();
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  // Con sesion guardada se entra directo al flujo del rol.
  const user = useAuthStore.getState().user;
  const initialRoute = !isSupabaseConfigured || !user
    ? 'Welcome'
    : user.role === 'owner'
      ? 'BusinessTabs'
      : 'DriverTabs';

  return (
    <ToastProvider>
      <NavigationContainer theme={navigationTheme(theme)}>
        <RootNavigator initialRouteName={initialRoute} />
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
