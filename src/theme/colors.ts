/**
 * Paleta "Jungle Vibe": verde selva profundo como primario, dorado calido
 * como acento, superficies con tinte verde. Material + Aurora UI.
 */
export interface ThemeColors {
  // marca
  primary: string;
  primaryMuted: string;
  onPrimary: string;
  accent: string; // dorado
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
  warning: string; // = dorado, usado para "reserved"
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
  primary: '#1E7D5A',
  primaryMuted: '#D6EFE4',
  onPrimary: '#FFFFFF',
  accent: '#C9A227',
  accentMuted: '#F5EAC6',
  onAccent: '#2A2205',

  background: '#F4F8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF4EF',
  surfaceElevated: '#FFFFFF',
  glass: 'rgba(255,255,255,0.6)',
  border: '#DBE6DF',
  divider: '#E6EEE9',

  text: '#0B1F17',
  textSecondary: '#3D5449',
  textTertiary: '#6B8177',
  textInverse: '#FFFFFF',

  success: '#1E7D5A',
  successMuted: '#D6EFE4',
  warning: '#C9A227',
  warningMuted: '#F5EAC6',
  danger: '#C0392B',
  dangerMuted: '#F7DDD9',
  info: '#2C7A7B',

  shadowTint: '#1E7D5A',
  glowGreen: 'rgba(30,125,90,0.35)',
  glowGold: 'rgba(201,162,39,0.30)',
  scrim: 'rgba(11,31,23,0.45)',

  mapMarkerAvailable: '#1E7D5A',
  mapMarkerReserved: '#C9A227',
  mapMarkerOccupied: '#C0392B',
  mapMarkerDisabled: '#6B8177',
};

export const darkColors: ThemeColors = {
  primary: '#3DD9A0',
  primaryMuted: '#123B2C',
  onPrimary: '#04140D',
  accent: '#E8C766',
  accentMuted: '#3A3117',
  onAccent: '#1B1603',

  background: '#07130E',
  surface: '#0E1F18',
  surfaceAlt: '#132A20',
  surfaceElevated: '#163024',
  glass: 'rgba(14,31,24,0.55)',
  border: '#1E3A2D',
  divider: '#173026',

  text: '#EAF5EF',
  textSecondary: '#A9C4B7',
  textTertiary: '#7A968A',
  textInverse: '#07130E',

  success: '#3DD9A0',
  successMuted: '#123B2C',
  warning: '#E8C766',
  warningMuted: '#3A3117',
  danger: '#F0655A',
  dangerMuted: '#3B1B18',
  info: '#4FD1C5',

  shadowTint: '#000000',
  glowGreen: 'rgba(61,217,160,0.28)',
  glowGold: 'rgba(232,199,102,0.22)',
  scrim: 'rgba(0,0,0,0.6)',

  mapMarkerAvailable: '#3DD9A0',
  mapMarkerReserved: '#E8C766',
  mapMarkerOccupied: '#F0655A',
  mapMarkerDisabled: '#7A968A',
};

export const palette = { light: lightColors, dark: darkColors };
