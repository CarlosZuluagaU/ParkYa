import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { DashboardScreen } from '../features/business/screens/DashboardScreen';
import { MySpacesScreen } from '../features/business/screens/MySpacesScreen';
import { ReservationsScreen } from '../features/business/screens/ReservationsScreen';
import { EarningsScreen } from '../features/business/screens/EarningsScreen';
import { useTheme } from '../theme';
import { useOwnerUnreadTotal } from '../features/chat/useUnread';
import type { BusinessTabParamList } from './types';

const Tab = createBottomTabNavigator<BusinessTabParamList>();

type IconName = keyof typeof Ionicons.glyphMap;

const ICONS: Record<keyof BusinessTabParamList, IconName> = {
  Dashboard: 'grid-outline',
  MySpaces: 'business-outline',
  Reservations: 'calendar-outline',
  Earnings: 'cash-outline',
};

export function BusinessTabs() {
  const theme = useTheme();
  const unread = useOwnerUnreadTotal();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarLabelStyle: { fontFamily: theme.typography.fontFamily.bodySemiBold },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Panel' }} />
      <Tab.Screen name="MySpaces" component={MySpacesScreen} options={{ title: 'Mis espacios' }} />
      <Tab.Screen
        name="Reservations"
        component={ReservationsScreen}
        options={{ title: 'Reservas', tabBarBadge: unread > 0 ? unread : undefined }}
      />
      <Tab.Screen name="Earnings" component={EarningsScreen} options={{ title: 'Ingresos' }} />
    </Tab.Navigator>
  );
}
