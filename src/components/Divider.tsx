import React from 'react';
import { View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';

export interface DividerProps {
  spacing?: number;
  style?: ViewStyle;
}

export function Divider({ spacing = 0, style }: DividerProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          height: 1,
          backgroundColor: theme.colors.divider,
          marginVertical: spacing,
        },
        style,
      ]}
    />
  );
}
