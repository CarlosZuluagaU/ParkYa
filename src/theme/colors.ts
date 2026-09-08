/**
 * Paleta "Jungle Vibe" — alineada 1:1 con el mockup de referencia
 * (ParkYa — Mockups moviles): verde selva como unico color de marca,
 * dorado reservado solo para el estado "reservado", tinta casi negra
 * como texto principal. Material + Aurora UI.
 */
export interface ThemeColors {
  // marca
  primary: string;
  primaryMuted: string;
  onPrimary: string;
  accent: string; // alias de marca (mismo verde; se mantiene por compatibilidad)
  accentMuted: string;
  onAccent: string;

  // fondos y superficies
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  glass: string; // relleno translucido para GlassPanel (usar con blur)
  border: string;
  divider: string;

  // texto
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // semantico
  success: string;
  successMuted: string;
  warning: string; // dorado, usado para "reservado"
  warningMuted: string;
  danger: string;
  dangerMuted: string;
  info: string;

  // efectos
  shadowTint: string; // color base de sombras tintadas
  glowGreen: string;
  glowGold: string;
  scrim: string; // overlay oscuro para modales

  // mapa
  mapMarkerAvailable: string;
  mapMarkerReserved: string;
  mapMarkerOccupied: string;
  mapMarkerDisabled: string;
}

export const lightColors: ThemeColors = {
  primary: '#2BA84A',
  primaryMuted: 'rgba(43,168,74,0.12)',
  onPrimary: '#FCFFFC',
  accent: '#2BA84A',
  accentMuted: 'rgba(43,168,74,0.12)',
  onAccent: '#FCFFFC',

  background: '#FCFFFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F0F5F1',
  surfaceElevated: '#FFFFFF',
  glass: 'rgba(255,255,255,0.62)',
  border: 'rgba(4,15,15,0.10)',
  divider: 'rgba(4,15,15,0.10)',

  text: '#040F0F',
  textSecondary: '#5C6B68',
  textTertiary: '#8CA39D',
  textInverse: '#FCFFFC',

  success: '#248232',
  successMuted: 'rgba(36,130,50,0.12)',
  warning: '#B08A2E',
  warningMuted: 'rgba(176,138,46,0.14)',
  danger: '#B23A2E',
  dangerMuted: 'rgba(178,58,46,0.12)',
  info: '#2C7A7B',

  shadowTint: '#248232',
  glowGreen: 'rgba(43,168,74,0.30)',
  glowGold: 'rgba(36,130,50,0.22)',
  scrim: 'rgba(4,15,15,0.45)',

  mapMarkerAvailable: '#248232',
  mapMarkerReserved: '#B08A2E',
  mapMarkerOccupied: '#B23A2E',
  mapMarkerDisabled: '#8CA39D',
};

export const darkColors: ThemeColors = {
  primary: '#38C95C',
  primaryMuted: 'rgba(56,201,92,0.16)',
  onPrimary: '#04140D',
  accent: '#38C95C',
  accentMuted: 'rgba(56,201,92,0.16)',
  onAccent: '#04140D',

  background: '#040F0F',
  surface: '#2D3A3A',
  surfaceAlt: '#16201F',
  surfaceElevated: '#344242',
  glass: 'rgba(45,58,58,0.58)',
  border: 'rgba(252,255,252,0.09)',
  divider: 'rgba(252,255,252,0.09)',

  text: '#FCFFFC',
  textSecondary: '#9FB3AC',
  textTertiary: '#6E827C',
  textInverse: '#040F0F',

  success: '#3AA24A',
  successMuted: 'rgba(58,162,74,0.16)',
  warning: '#D1AB55',
  warningMuted: 'rgba(209,171,85,0.16)',
  danger: '#E0574A',
  dangerMuted: 'rgba(224,87,74,0.16)',
  info: '#4FD1C5',

  shadowTint: '#000000',
  glowGreen: 'rgba(56,201,92,0.55)',
  glowGold: 'rgba(43,168,74,0.38)',
  scrim: 'rgba(0,0,0,0.6)',

  mapMarkerAvailable: '#3AA24A',
  mapMarkerReserved: '#D1AB55',
  mapMarkerOccupied: '#E0574A',
  mapMarkerDisabled: '#6E827C',
};

export const palette = { light: lightColors, dark: darkColors };
