import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import {
  Avatar,
  Button,
  Card,
  Divider,
  ListItem,
  ScreenContainer,
  SegmentedControl,
  Text,
  useToast,
  type SegmentOption,
} from '../../../components';
import {
  useAuthStore,
  useFavoritesStore,
  useThemeStore,
  useVehiclesStore,
  type ThemeMode,
} from '../../../store';
import { useTheme } from '../../../theme';
import { useCurrentDriver } from '../useCurrentDriver';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const THEME_OPTIONS: SegmentOption<ThemeMode>[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Sistema' },
];

export function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const toast = useToast();
  const driver = useCurrentDriver();

  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const logout = useAuthStore((s) => s.logout);

  const vehicles = useVehiclesStore((s) => s.vehicles);
  const favIds = useFavoritesStore((s) => s.spaceIds);
  const vehicleCount = vehicles.filter((v) => v.ownerId === driver.id).length;

  const onLogout = async () => {
    await logout();
    navigation
      .getParent<Nav>()
      ?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    toast.show('Sesion cerrada', 'info');
  };

  return (
    <ScreenContainer scroll>
      <Text variant="display">Perfil</Text>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Avatar uri={driver.avatarUrl} name={driver.fullName} size={56} />
          <View style={{ flex: 1 }}>
            <Text variant="subtitle" numberOfLines={1}>
              {driver.fullName}
            </Text>
            <Text
              variant="caption"
              numberOfLines={1}
              style={{ color: theme.colors.textSecondary }}
            >
              {driver.email}
            </Text>
            {driver.phone ? (
              <Text variant="caption" style={{ color: theme.colors.textTertiary }}>
                {driver.phone}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>

      <Text
        variant="overline"
        style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.xl }}
      >
        Apariencia
      </Text>
      <SegmentedControl
        style={{ marginTop: theme.spacing.sm }}
        options={THEME_OPTIONS}
        value={mode}
        onChange={setMode}
      />

      <Text
        variant="overline"
        style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.xl }}
      >
        Cuenta
      </Text>
      <Card
        padded={false}
        style={{ marginTop: theme.spacing.sm, paddingHorizontal: theme.spacing.lg }}
      >
        <ListItem
          title="Mis vehiculos"
          subtitle={`${vehicleCount} ${vehicleCount === 1 ? 'vehiculo' : 'vehiculos'}`}
          leading={
            <Ionicons name="car-outline" size={22} color={theme.colors.primary} />
          }
          trailing={
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.textTertiary}
            />
          }
          onPress={() => navigation.navigate('Vehicles')}
        />
        <Divider />
        <ListItem
          title="Favoritos"
          subtitle={`${favIds.length} ${favIds.length === 1 ? 'espacio' : 'espacios'}`}
          leading={
            <Ionicons name="heart-outline" size={22} color={theme.colors.primary} />
          }
          trailing={
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.textTertiary}
            />
          }
          onPress={() => navigation.navigate('Favorites')}
        />
      </Card>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Button label="Cerrar sesion" variant="ghost" onPress={onLogout} />
      </View>
    </ScreenContainer>
  );
}
