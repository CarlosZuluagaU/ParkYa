import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Button, GlowBackground, ScreenContainer, Text } from '../../../components';
import { isSupabaseConfigured } from '../../../lib/supabase';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

/** Pines de precio flotando en el hero, como en el mockup de Bienvenida. */
function PricePin({ label, top, left, right, near }: {
  label: string;
  top: number;
  left?: number;
  right?: number;
  near?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        position: 'absolute',
        top,
        left,
        right,
        backgroundColor: near ? theme.colors.primary : theme.colors.surface,
        borderWidth: near ? 0 : 1.5,
        borderColor: theme.colors.border,
        borderRadius: theme.radii.pill,
        paddingHorizontal: 12,
        paddingVertical: 6,
      }}
    >
      <Text
        variant="overline"
        style={{ color: near ? theme.colors.onPrimary : theme.colors.text, letterSpacing: 0 }}
      >
        {label}
      </Text>
    </View>
  );
}

export function WelcomeScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();

  return (
    <ScreenContainer padded={false} edges={['bottom']}>
      <View style={{ height: 300, overflow: 'hidden' }}>
        <GlowBackground intensity="hero" />
        <PricePin label="$3.800" top={64} left={34} />
        <PricePin label="$4.500" top={118} right={40} near />
        <PricePin label="$5.200" top={190} left={70} />
      </View>

      <View
        style={{
          flex: 1,
          alignItems: 'center',
          paddingHorizontal: theme.spacing.xl,
          paddingBottom: theme.spacing.xl,
          justifyContent: 'flex-end',
          gap: theme.spacing.lg,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: theme.spacing.xs,
          }}
        >
          <Text variant="display" style={{ color: theme.colors.onPrimary, fontSize: 38 }}>
            P
          </Text>
        </View>

        <Text variant="title" center style={{ textTransform: 'uppercase' }}>
          Bienvenido a ParkYa
        </Text>
        <Text
          variant="body"
          center
          style={{ color: theme.colors.textSecondary, maxWidth: 280 }}
        >
          Encuentra y reserva parqueadero disponible en segundos, estes donde estes.
        </Text>

        <View style={{ width: '100%', gap: theme.spacing.md, marginTop: theme.spacing.xs }}>
          <Button
            label="Buscar parqueo"
            onPress={() => navigation.navigate(isSupabaseConfigured ? 'DriverLogin' : 'DriverTabs')}
          />
          <Button
            label="Tengo un negocio"
            variant="ghost"
            onPress={() => navigation.navigate('BusinessLogin')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}
