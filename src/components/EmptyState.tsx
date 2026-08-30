import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { Button } from './Button';
import { Text } from './Text';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
  style?: ViewStyle;
}

export function EmptyState({
  icon,
  title,
  message,
  ctaLabel,
  onCtaPress,
  style,
}: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { padding: theme.spacing.xl }, style]}>
      {icon ? <View style={{ marginBottom: theme.spacing.md }}>{icon}</View> : null}
      <Text variant="subtitle" center>
        {title}
      </Text>
      {message ? (
        <Text
          variant="body"
          center
          style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}
        >
          {message}
        </Text>
      ) : null}
      {ctaLabel && onCtaPress ? (
        <View style={{ marginTop: theme.spacing.lg, alignSelf: 'stretch' }}>
          <Button label={ctaLabel} onPress={onCtaPress} variant="secondary" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
});
