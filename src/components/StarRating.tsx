import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme';

export interface StarRatingProps {
  value: number; // 0-5
  onChange?: (value: number) => void;
  size?: number;
  style?: ViewStyle;
}

/** Fila de estrellas para calificar (Recibo del conductor). */
export function StarRating({ value, onChange, size = 26, style }: StarRatingProps) {
  const theme = useTheme();
  const stars = [1, 2, 3, 4, 5];

  return (
    <View style={[styles.row, style]}>
      {stars.map((s) => {
        const filled = s <= value;
        const Wrapper = onChange ? Pressable : View;
        return (
          <Wrapper key={s} onPress={onChange ? () => onChange(s) : undefined}>
            <Ionicons
              name={filled ? 'star' : 'star-outline'}
              size={size}
              color={filled ? theme.colors.primary : theme.colors.border}
            />
          </Wrapper>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
});
