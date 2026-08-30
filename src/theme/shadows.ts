import { Platform, ViewStyle } from 'react-native';

export type ElevationLevel = 'none' | 'sm' | 'md' | 'lg';

/**
 * Sombras con tinte (verde en claro, negro en oscuro) para el look Aurora.
 * `tint` viene de `theme.colors.shadowTint`.
 */
export function makeShadow(level: ElevationLevel, tint: string): ViewStyle {
  if (level === 'none') {
    return Platform.select<ViewStyle>({
      android: { elevation: 0 },
      default: {
        shadowColor: 'transparent',
        shadowOpacity: 0,
        shadowRadius: 0,
        shadowOffset: { width: 0, height: 0 },
      },
    })!;
  }

  const config: Record<
    Exclude<ElevationLevel, 'none'>,
    { elevation: number; radius: number; opacity: number; height: number }
  > = {
    sm: { elevation: 2, radius: 6, opacity: 0.12, height: 2 },
    md: { elevation: 6, radius: 14, opacity: 0.18, height: 6 },
    lg: { elevation: 12, radius: 24, opacity: 0.24, height: 12 },
  };

  const c = config[level];

  return Platform.select<ViewStyle>({
    android: { elevation: c.elevation, shadowColor: tint },
    default: {
      shadowColor: tint,
      shadowOpacity: c.opacity,
      shadowRadius: c.radius,
      shadowOffset: { width: 0, height: c.height },
    },
  })!;
}
