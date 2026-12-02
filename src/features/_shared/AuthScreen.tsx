import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Button,
  GlassPanel,
  IconButton,
  Input,
  ScreenContainer,
  Text,
  useToast,
} from '../../components';
import { useAuthStore } from '../../store';
import { useTheme } from '../../theme';
import type { UserRole } from '../../types';
import type { RootStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<RootStackParamList, 'DriverLogin' | 'Register'>;

const HOME: Record<UserRole, 'DriverTabs' | 'BusinessTabs'> = {
  driver: 'DriverTabs',
  owner: 'BusinessTabs',
};

/**
 * Inicio de sesion del Conductor (`DriverLogin`) y registro de ambos perfiles
 * (`Register`, con el rol en los params). El login de Negocios tiene su propia
 * pantalla con la marca del portal.
 */
export function AuthScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const theme = useTheme();
  const toast = useToast();

  const isRegister = route.name === 'Register';
  const role: UserRole = route.params?.role ?? 'driver';

  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const loading = useAuthStore((s) => s.status === 'loading');

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (loading) return;
    if (isRegister && !fullName.trim()) return setError('Escribe tu nombre.');
    if (isRegister && role === 'owner' && !businessName.trim()) {
      return setError('Escribe el nombre del negocio.');
    }
    if (!email.includes('@')) return setError('Escribe un correo valido.');
    if (password.length < 6) return setError('La contrasena debe tener al menos 6 caracteres.');

    setError(null);
    try {
      if (isRegister) {
        const signedIn = await register({ role, fullName, businessName, email, password });
        if (!signedIn) {
          toast.show('Cuenta creada. Confirma tu correo para entrar.', 'info');
          navigation.goBack();
          return;
        }
      } else {
        await login(email, password, role);
      }
      navigation.reset({ index: 0, routes: [{ name: HOME[role] }] });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <ScreenContainer glow="hero" scroll contentStyle={{ flexGrow: 1 }}>
      <IconButton accessibilityLabel="Volver" onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={22} color={theme.colors.text} />
      </IconButton>

      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: theme.spacing.xl }}>
        <Text variant="title" center style={{ textTransform: 'uppercase' }}>
          {isRegister ? 'Crear cuenta' : 'Iniciar sesion'}
        </Text>
        <Text
          variant="caption"
          center
          style={{ color: theme.colors.textSecondary, marginTop: 4, marginBottom: theme.spacing.xl }}
        >
          {role === 'owner' ? 'ParkYa Negocios' : 'Encuentra y reserva parqueadero'}
        </Text>

        <GlassPanel style={{ gap: theme.spacing.md }}>
          {isRegister ? (
            <Input
              label="Nombre completo"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              value={fullName}
              onChangeText={setFullName}
            />
          ) : null}
          {isRegister && role === 'owner' ? (
            <Input
              label="Nombre del negocio"
              autoCapitalize="words"
              value={businessName}
              onChangeText={setBusinessName}
            />
          ) : null}
          <Input
            label="Correo electronico"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            leftIcon={<Ionicons name="mail-outline" size={16} color={theme.colors.textTertiary} />}
          />
          <Input
            label="Contrasena"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            textContentType={isRegister ? 'newPassword' : 'password'}
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
            value={password}
            onChangeText={setPassword}
            error={error}
            hint={isRegister && !error ? 'Minimo 6 caracteres' : undefined}
            leftIcon={
              <Ionicons name="lock-closed-outline" size={16} color={theme.colors.textTertiary} />
            }
          />
          <Button
            label={isRegister ? 'Crear cuenta' : 'Iniciar sesion'}
            loading={loading}
            onPress={() => void submit()}
          />
        </GlassPanel>

        {!isRegister ? (
          <Text
            variant="caption"
            center
            onPress={() => navigation.navigate('Register', { role })}
            style={{ color: theme.colors.primary, fontWeight: '700', marginTop: theme.spacing.lg }}
          >
            ¿No tienes cuenta? Registrate
          </Text>
        ) : null}
      </View>
    </ScreenContainer>
  );
}
