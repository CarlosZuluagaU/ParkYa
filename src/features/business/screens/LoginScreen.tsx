import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Button,
  GlassPanel,
  Input,
  ScreenContainer,
  Text,
  useToast,
} from '../../../components';
import { isSupabaseConfigured } from '../../../lib/supabase';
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

  // Las credenciales de demo solo existen sin backend.
  const [email, setEmail] = useState(isSupabaseConfigured ? '' : DEMO_EMAIL);
  const [password, setPassword] = useState(isSupabaseConfigured ? '' : DEMO_PASSWORD);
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
    <ScreenContainer glow="hero" scroll contentStyle={{ justifyContent: 'center', flex: 1 }}>
      <View style={{ alignItems: 'center', marginBottom: theme.spacing.xl }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: theme.spacing.md,
          }}
        >
          <Text variant="heading" style={{ color: theme.colors.onPrimary, fontSize: 32 }}>
            P
          </Text>
        </View>
        <Text variant="title" center style={{ textTransform: 'uppercase' }}>
          ParkYa Negocios
        </Text>
        <Text variant="caption" style={{ color: theme.colors.textSecondary, marginTop: 4 }}>
          Administra tu parqueadero
        </Text>
      </View>

      <GlassPanel style={{ gap: theme.spacing.md }}>
        <Input
          label="Correo electronico"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          returnKeyType="next"
          value={email}
          onChangeText={setEmail}
          leftIcon={<Ionicons name="mail-outline" size={16} color={theme.colors.textTertiary} />}
        />
        <Input
          label="Contrasena"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
          value={password}
          onChangeText={setPassword}
          error={error}
          hint={error || isSupabaseConfigured ? undefined : `Demo: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`}
          leftIcon={<Ionicons name="lock-closed-outline" size={16} color={theme.colors.textTertiary} />}
        />
        <Text
          variant="caption"
          onPress={() => toast.show('Recuperacion de contrasena proximamente', 'info')}
          style={{ alignSelf: 'flex-end', color: theme.colors.textSecondary }}
        >
          ¿Olvidaste tu contrasena?
        </Text>
        <Button
          label={status === 'loading' ? 'Ingresando...' : 'Iniciar sesion'}
          loading={status === 'loading'}
          onPress={submit}
        />
        {isSupabaseConfigured ? (
          <Text
            variant="caption"
            center
            onPress={() => navigation.navigate('Register', { role: 'owner' })}
            style={{ color: theme.colors.primary, fontWeight: '700' }}
          >
            ¿Tu negocio aun no esta en ParkYa? Registralo
          </Text>
        ) : null}
      </GlassPanel>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.lg,
        }}
      >
        <Ionicons name="business-outline" size={15} color={theme.colors.textSecondary} />
        <Text variant="caption" style={{ color: theme.colors.textSecondary, fontWeight: '700' }}>
          +1.200 parqueaderos afiliados
        </Text>
      </View>
    </ScreenContainer>
  );
}
