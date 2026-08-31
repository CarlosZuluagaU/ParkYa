import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  ListItem,
  ScreenContainer,
  StatusDot,
  Text,
} from '../../../components';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import { MOCK_DRIVER } from '../../../services/mock/users.mock';
import type { RootStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/**
 * Host de la tab "Actividad": si hay sesion en curso, enruta a ActiveSession;
 * si no, muestra el historial que lleva a Receipt. No define UI nueva de flujo,
 * solo reutiliza las pantallas ActiveSession / Receipt.
 */
export function ActivityScreen() {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();

  const active = useReservationsStore((s) => s.getActiveForDriver(MOCK_DRIVER.id));
  const history = useReservationsStore(
    useShallow((s) => s.getHistoryForDriver(MOCK_DRIVER.id)),
  );
  const getSpaceById = useSpacesStore((s) => s.getSpaceById);

  return (
    <ScreenContainer scroll>
      <Text variant="display">Actividad</Text>

      {active ? (
        <Card style={{ marginTop: theme.spacing.lg }}>
          <StatusDot status={active.status} />
          <Text variant="subtitle" style={{ marginTop: theme.spacing.sm }}>
            {getSpaceById(active.spaceId)?.name ?? 'Reserva en curso'}
          </Text>
          <Text variant="caption" style={{ color: theme.colors.textSecondary }}>
            {formatDateTime(active.startTime)}
          </Text>
          <View style={{ marginTop: theme.spacing.md }}>
            <Button
              label="Ver sesion activa"
              onPress={() =>
                navigation.navigate('ActiveSession', { reservationId: active.id })
              }
            />
          </View>
        </Card>
      ) : null}

      <Text variant="overline" style={{ color: theme.colors.textTertiary, marginTop: theme.spacing.xl }}>
        Historial
      </Text>

      {history.length === 0 ? (
        <EmptyState
          title="Sin viajes todavia"
          message="Cuando completes una reserva, veras el recibo aqui."
        />
      ) : (
        <Card padded={false} style={{ marginTop: theme.spacing.sm, paddingHorizontal: theme.spacing.lg }}>
          {history.map((r, i) => (
            <View key={r.id}>
              {i > 0 ? <Divider /> : null}
              <ListItem
                title={getSpaceById(r.spaceId)?.name ?? r.spaceId}
                subtitle={`${formatDateTime(r.createdAt)} - ${formatCOP(r.total)}`}
                trailing={<StatusDot status={r.status} showLabel={false} />}
                onPress={() => navigation.navigate('Receipt', { reservationId: r.id })}
              />
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}
