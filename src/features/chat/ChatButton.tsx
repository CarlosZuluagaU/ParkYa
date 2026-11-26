import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Button, IconButton, Text } from '../../components';
import { useTheme } from '../../theme';
import type { UserRole } from '../../types';
import { useUnreadInReservation } from './useUnread';

export interface ChatButtonProps {
  reservationId: string;
  /** Desde que lado se abre el chat. */
  as: UserRole;
  /** Id de quien mira, para contar sus mensajes sin leer. */
  myId: string;
  /** `button`: boton ancho con texto. `icon`: boton redondo compacto. */
  mode?: 'button' | 'icon';
  label?: string;
}

/** Abre el chat de la reserva y muestra cuantos mensajes faltan por leer. */
export function ChatButton({ reservationId, as, myId, mode = 'icon', label }: ChatButtonProps) {
  const theme = useTheme();
  const navigation = useNavigation();
  const unread = useUnreadInReservation(reservationId, myId);
  const open = () => navigation.navigate('Chat', { reservationId, as });

  const badge =
    unread > 0 ? (
      <View
        style={[
          styles.badge,
          { backgroundColor: theme.colors.danger, borderColor: theme.colors.surface },
        ]}
      >
        <Text variant="caption" style={styles.badgeText}>
          {unread > 9 ? '9+' : unread}
        </Text>
      </View>
    ) : null;

  if (mode === 'button') {
    return (
      <View>
        <Button
          label={label ?? 'Chat'}
          variant="secondary"
          onPress={open}
          icon={<Ionicons name="chatbubbles-outline" size={18} color={theme.colors.primary} />}
        />
        {badge}
      </View>
    );
  }

  return (
    <View>
      <IconButton
        size={40}
        accessibilityLabel={unread > 0 ? `Abrir chat, ${unread} sin leer` : 'Abrir chat'}
        onPress={open}
      >
        <Ionicons name="chatbubble-ellipses-outline" size={20} color={theme.colors.primary} />
      </IconButton>
      {badge}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#FFFFFF', fontSize: 11, lineHeight: 13 },
});
