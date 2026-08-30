import React from 'react';
import { View } from 'react-native';

import { Badge, Button, Card, Divider, ScreenContainer, Text } from '../../components';
import { useTheme } from '../../theme';

export interface PlaceholderAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

export interface PlaceholderScreenProps {
  flow: 'Conductor' | 'Negocios';
  title: string;
  description: string;
  /** Pares clave/valor de los params de navegacion recibidos. */
  params?: Record<string, string | undefined>;
  actions?: PlaceholderAction[];
  glow?: boolean | 'subtle' | 'hero';
}

/**
 * Pantalla stub navegable. Sirve para verificar los back-stacks antes de
 * implementar la UI real de cada pantalla.
 */
export function PlaceholderScreen({
  flow,
  title,
  description,
  params,
  actions = [],
  glow,
}: PlaceholderScreenProps) {
  const theme = useTheme();
  const paramEntries = Object.entries(params ?? {}).filter(([, v]) => v != null);

  return (
    <ScreenContainer scroll glow={glow}>
      <Badge label={flow} tone={flow === 'Conductor' ? 'primary' : 'warning'} />
      <Text variant="display" style={{ marginTop: theme.spacing.md }}>
        {title}
      </Text>
      <Text
        variant="body"
        style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}
      >
        {description}
      </Text>

      {paramEntries.length > 0 ? (
        <Card style={{ marginTop: theme.spacing.lg }}>
          <Text variant="overline" style={{ color: theme.colors.textTertiary }}>
            Params de navegacion
          </Text>
          <Divider style={{ marginVertical: theme.spacing.sm }} />
          {paramEntries.map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
                {k}
              </Text>
              <Text variant="bodyStrong">{v}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        {actions.map((a) => (
          <Button
            key={a.label}
            label={a.label}
            onPress={a.onPress}
            variant={a.variant ?? 'primary'}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}
