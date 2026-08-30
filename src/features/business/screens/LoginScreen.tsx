import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Button,
  Card,
  Input,
  ScreenContainer,
  Text,
  useToast,
} from '../../../components';
import { useAuthStore } from '../../../store';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'BusinessLogin'>;

const DEMO_EMAIL = 'negocios@elpobladoparking.co';
const DEMO_PASSWORD = 'parkya';

export function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const toast = useToast();
  const loginOwner = useAuthStore((s) => s.loginOwner);
  const status = useAuthStore((s) => s.status);

  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await loginOwner(email, password);
      navigation.reset({ index: 0, routes: [{ name: 'BusinessTabs' }] });
    } catch (e) {
      setError((e as Error).message);
      toast.show('No se pudo iniciar sesion', 'error');
    }
  };

  return (
    <ScreenContainer glow="hero" scroll>
      <View style={{ marginTop: theme.spacing.xxl }}>
        <Text variant="overline" style={{ color: theme.colors.accent }}>
          ParkYa Negocios
        </Text>
        <Text variant="display" style={{ marginTop: theme.spacing.xs }}>
          Administra tu parqueadero
        </Text>
      </View>

      <Card style={{ marginTop: theme.spacing.xl, gap: theme.spacing.md }}>
        <Input
          label="Correo"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Input
          label="Contrasena"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={error}
          hint="Demo: negocios@elpobladoparking.co / parkya"
        />
        <Button
          label={status === 'loading' ? 'Ingresando...' : 'Ingresar'}
          loading={status === 'loading'}
          onPress={submit}
        />
      </Card>
    </ScreenContainer>
  );
}
