import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useShallow } from 'zustand/react/shallow';

import {
  Avatar,
  Card,
  Gauge,
  IconButton,
  KpiStatCard,
  ScreenContainer,
  Text,
} from '../../../components';
import { useAuthStore, useReservationsStore, useSpacesStore } from '../../../store';
import type { RootStackParamList } from '../../../navigation/types';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { useCurrentOwner } from '../useCurrentOwner';

export function DashboardScreen() {
  const theme = useTheme();
  const owner = useCurrentOwner();
  const navigation = useNavigation();
  const logout = useAuthStore((s) => s.logout);

  const onLogout = async () => {
    await logout();
    navigation
      .getParent<NativeStackNavigationProp<RootStackParamList>>()
      ?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  const spaces = useSpacesStore(useShallow((s) => s.getSpacesByOwner(owner.id)));
  const reservations = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds)),
  );

  const totalSlots = spaces.reduce((sum, s) => sum + s.totalSlots, 0);
  const availableSlots = spaces.reduce((sum, s) => sum + s.availableSlots, 0);
  const occupiedSlots = Math.max(0, totalSlots - availableSlots);
  const occupancyPct = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

  const openReservations = reservations.filter((r) =>
    ['pending', 'confirmed', 'active'].includes(r.status),
  ).length;
  const activeSessions = reservations.filter((r) => r.status === 'active').length;
  const completed = reservations.filter((r) => r.status === 'completed');
  const totalEarnings = completed.reduce((sum, r) => sum + r.subtotal, 0);

  const firstName = owner.fullName.split(' ')[0];

  return (
    <ScreenContainer scroll glow="subtle">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <Avatar uri={owner.avatarUrl} name={owner.fullName} size={48} />
        <View style={{ flex: 1 }}>
          <Text variant="subtitle">Hola, {firstName}</Text>
          <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
            {owner.businessName}
          </Text>
        </View>
        <IconButton accessibilityLabel="Cerrar sesion" onPress={() => void onLogout()}>
          <Ionicons name="log-out-outline" size={20} color={theme.colors.text} />
        </IconButton>
      </View>

      <Card style={{ marginTop: theme.spacing.lg }}>
        <Text
          variant="overline"
          style={{ color: theme.colors.textTertiary, letterSpacing: 0.6 }}
        >
          Ingresos liquidados
        </Text>
        <Text variant="display" style={{ marginTop: 6 }}>
          {formatCOP(totalEarnings)}
        </Text>
        <Text variant="caption" style={{ color: theme.colors.textTertiary, marginTop: 2 }}>
          {completed.length} sesiones completadas
        </Text>
      </Card>

      <Card
        style={{
          marginTop: theme.spacing.md,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.lg,
        }}
      >
        <Gauge percent={occupancyPct} label="Ocupacion" />
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">Ocupacion actual</Text>
          <Text
            variant="caption"
            style={{ color: theme.colors.textSecondary, marginTop: 2 }}
          >
            {occupiedSlots} de {totalSlots} espacios ocupados en este momento.
          </Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
        <KpiStatCard label="Reservas abiertas" value={String(openReservations)} glow={false} />
        <KpiStatCard label="Sesiones activas" value={String(activeSessions)} glow={false} />
      </View>
    </ScreenContainer>
  );
}
