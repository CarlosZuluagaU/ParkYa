import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Button, ScreenContainer, Text } from '../../../components';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

export function WelcomeScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();

  return (
    <ScreenContainer glow="hero">
      <View style={{ flex: 1, justifyContent: 'center', gap: theme.spacing.sm }}>
        <Text variant="overline" style={{ color: theme.colors.primary }}>
          ParkYa
        </Text>
        <Text variant="displayLg">Encuentra parqueo{'\n'}sin dar vueltas.</Text>
        <Text variant="body" style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}>
          Reserva y paga un espacio en segundos, o administra tu parqueadero con
          ParkYa Negocios.
        </Text>
      </View>

      <View style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.lg }}>
        <Button
          label="Buscar parqueo"
          onPress={() => navigation.navigate('DriverTabs')}
        />
        <Button
          label="Tengo un negocio"
          variant="ghost"
          onPress={() => navigation.navigate('BusinessLogin')}
        />
      </View>
    </ScreenContainer>
  );
}
