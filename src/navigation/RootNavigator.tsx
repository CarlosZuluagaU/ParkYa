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
import { AuthScreen } from '../features/_shared/AuthScreen';
import { ScanAccessScreen } from '../features/business/screens/ScanAccessScreen';
import { ChatScreen } from '../features/chat/ChatScreen';
import { DriverTabs } from './DriverTabs';
import { BusinessTabs } from './BusinessTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Un unico Stack raiz contiene ambos flujos. Las pantallas de detalle
 * (SpaceDetail, Reserve, ActiveSession, Receipt, EditSpace) viven aqui para
 * empujarse por encima de las barras de tabs.
 */
export function RootNavigator({
  initialRouteName = 'Welcome',
}: {
  initialRouteName?: keyof RootStackParamList;
}) {
  return (
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="DriverLogin" component={AuthScreen} />
      <Stack.Screen name="Register" component={AuthScreen} />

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
      <Stack.Screen name="ScanAccess" component={ScanAccessScreen} />

      {/* Compartido */}
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}
