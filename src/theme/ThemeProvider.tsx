import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme, ViewStyle } from 'react-native';

import { useThemeStore } from '../store/useThemeStore';
import { darkColors, lightColors, ThemeColors } from './colors';
import { ElevationLevel, makeShadow } from './shadows';
import { radii, Radii } from './radii';
import { spacing, Spacing } from './spacing';
import { typography, Typography } from './typography';

export interface Theme {
  scheme: 'light' | 'dark';
  colors: ThemeColors;
  typography: Typography;
  radii: Radii;
  spacing: Spacing;
  shadow: (level: ElevationLevel) => ViewStyle;
}

function buildTheme(scheme: 'light' | 'dark'): Theme {
  const colors = scheme === 'dark' ? darkColors : lightColors;
  return {
    scheme,
    colors,
    typography,
    radii,
    spacing,
    shadow: (level) => makeShadow(level, colors.shadowTint),
  };
}

const ThemeContext = createContext<Theme>(buildTheme('light'));

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useThemeStore((s) => s.mode);
  const system = useColorScheme();
  const scheme: 'light' | 'dark' =
    mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

  const theme = useMemo(() => buildTheme(scheme), [scheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): Theme {
  return useContext(ThemeContext);
}
