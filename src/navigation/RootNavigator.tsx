import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { WelcomeScreen } from '../features/driver/screens/WelcomeScreen';
import { SpaceDetailScreen } from '../features/driver/screens/SpaceDetailScreen';
import { ReserveScreen } from '../features/driver/screens/ReserveScreen';
import { ActiveSessionScreen } from '../features/driver/screens/ActiveSessionScreen';
import { ReceiptScreen } from '../features/driver/screens/ReceiptScreen';
import { FavoritesScreen } from '../features/driver/screens/FavoritesScreen';
import { VehiclesScreen } from '../features/driver/screens/VehiclesScreen';
import { EditVehicleScreen } from '../features/driver/screens/EditVehicleScreen';
import { LoginScreen } from '../features/business/screens/LoginScreen';
import { EditSpaceScreen } from '../features/business/screens/EditSpaceScreen';
import { DriverTabs } from './DriverTabs';
import { BusinessTabs } from './BusinessTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Un unico Stack raiz contiene ambos flujos. Las pantallas de detalle
 * (SpaceDetail, Reserve, ActiveSession, Receipt, EditSpace) viven aqui para
 * empujarse por encima de las barras de tabs.
 */
export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />

      {/* Flujo Conductor */}
      <Stack.Screen name="DriverTabs" component={DriverTabs} />
      <Stack.Screen name="SpaceDetail" component={SpaceDetailScreen} />
      <Stack.Screen name="Reserve" component={ReserveScreen} />
      <Stack.Screen name="ActiveSession" component={ActiveSessionScreen} />
      <Stack.Screen name="Receipt" component={ReceiptScreen} />
      <Stack.Screen name="Favorites" component={FavoritesScreen} />
      <Stack.Screen name="Vehicles" component={VehiclesScreen} />
      <Stack.Screen name="EditVehicle" component={EditVehicleScreen} />

      {/* Flujo Negocios */}
      <Stack.Screen name="BusinessLogin" component={LoginScreen} />
      <Stack.Screen name="BusinessTabs" component={BusinessTabs} />
      <Stack.Screen name="EditSpace" component={EditSpaceScreen} />
    </Stack.Navigator>
  );
}
