import React from 'react';
import { TextStyle } from 'react-native';

import { useTheme } from '../theme';
import { formatClock } from '../utils/date';
import { Text } from './Text';

export interface TimerProps {
  /** ISO desde el que se cuenta (normalmente `checkInTime`). */
  since?: string;
  /** O bien segundos ya calculados (p. ej. desde `useLiveDuration`). */
  seconds?: number;
  color?: string;
  style?: TextStyle;
}

/**
 * Render puro del cronometro con cifras tabulares. El tick lo provee
 * `useLiveDuration` en la pantalla (ActiveSession).
 */
export function Timer({ since, seconds, color, style }: TimerProps) {
  const theme = useTheme();
  const total =
    seconds ??
    (since ? Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / 1000)) : 0);

  return (
    <Text variant="timer" style={[{ color: color ?? theme.colors.text }, style]}>
      {formatClock(total)}
    </Text>
  );
}
