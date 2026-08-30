import React from 'react';
import {
  Text as RNText,
  TextProps as RNTextProps,
  StyleProp,
  TextStyle,
} from 'react-native';

import { useTheme } from '../theme';
import type { ThemeColors } from '../theme';

type Variant = keyof ReturnType<typeof variantMap>;

function variantMap() {
  return {
    displayLg: 'displayLg',
    display: 'display',
    title: 'title',
    heading: 'heading',
    subtitle: 'subtitle',
    body: 'body',
    bodyStrong: 'bodyStrong',
    caption: 'caption',
    overline: 'overline',
    button: 'button',
    price: 'price',
    timer: 'timer',
  } as const;
}

export interface AppTextProps extends RNTextProps {
  variant?: Variant;
  color?: keyof ThemeColors;
  center?: boolean;
  style?: StyleProp<TextStyle>;
}

/** Texto con variantes tipograficas del tema "Jungle Vibe". */
export function Text({
  variant = 'body',
  color = 'text',
  center,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  return (
    <RNText
      {...rest}
      style={[
        theme.typography.textVariants[variant],
        { color: theme.colors[color] },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}
