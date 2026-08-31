import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import {
  Card,
  Divider,
  EmptyState,
  ListItem,
  ScreenContainer,
  SegmentedControl,
  StatusDot,
  Text,
} from '../../../components';
import { useReservationsStore, useSpacesStore } from '../../../store';
import { useTheme } from '../../../theme';
import { formatCOP } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import { OPEN_RESERVATION_STATUSES } from '../../../types';
import { useCurrentOwner } from '../useCurrentOwner';

type Tab = 'upcoming' | 'history';

export function ReservationsScreen() {
  const theme = useTheme();
  const owner = useCurrentOwner();
  const [tab, setTab] = useState<Tab>('upcoming');

  const all = useReservationsStore(
    useShallow((s) => s.getForOwnerSpaces(owner.spaceIds)),
  );
  const getSpaceById = useSpacesStore((s) => s.getSpaceById);

  const rows = useMemo(
    () =>
      all.filter((r) =>
        tab === 'upcoming'
          ? OPEN_RESERVATION_STATUSES.includes(r.status)
          : !OPEN_RESERVATION_STATUSES.includes(r.status),
      ),
    [all, tab],
  );

  return (
    <ScreenContainer scroll>
      <Text variant="display">Reservas</Text>

      <SegmentedControl<Tab>
        style={{ marginTop: theme.spacing.lg }}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: 'Proximas' },
          { value: 'history', label: 'Historial' },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState
          title={tab === 'upcoming' ? 'Sin reservas proximas' : 'Sin historial'}
          message="Las reservas de tus espacios apareceran aqui."
        />
      ) : (
        <Card
          padded={false}
          style={{ marginTop: theme.spacing.lg, paddingHorizontal: theme.spacing.lg }}
        >
          {rows.map((r, i) => (
            <View key={r.id}>
              {i > 0 ? <Divider /> : null}
              <ListItem
                title={getSpaceById(r.spaceId)?.name ?? r.spaceId}
                subtitle={`${formatDateTime(r.startTime)} - ${formatCOP(r.total)}`}
                trailing={<StatusDot status={r.status} showLabel={false} />}
              />
            </View>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}
