import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : theme.colors.border;

  return (
    <View style={containerStyle}>
      {label ? (
        <Text variant="caption" style={{ color: theme.colors.textSecondary, marginBottom: 6 }}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            borderColor,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.surface,
            paddingHorizontal: theme.spacing.md,
          },
        ]}
      >
        {leftIcon ? <View style={styles.side}>{leftIcon}</View> : null}
        <TextInput
          selectionColor={theme.colors.primary}
          cursorColor={theme.colors.primary}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={theme.colors.textTertiary}
          style={[
            styles.input,
            theme.typography.textVariants.body,
            { color: theme.colors.text },
            style,
          ]}
        />
        {rightIcon ? <View style={styles.side}>{rightIcon}</View> : null}
      </View>
      {error ? (
        <Text variant="caption" style={{ color: theme.colors.danger, marginTop: 6 }}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" style={{ color: theme.colors.textTertiary, marginTop: 6 }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    minHeight: 52,
  },
  input: { flex: 1, paddingVertical: 12 },
  side: { paddingHorizontal: 4 },
});
