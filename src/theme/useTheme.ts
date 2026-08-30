import { Theme, useThemeContext } from './ThemeProvider';

/** Hook principal para consumir el tema dentro de componentes. */
export function useTheme(): Theme {
  return useThemeContext();
}
