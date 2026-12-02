import type { NavigatorScreenParams } from '@react-navigation/native';

import type { UserRole } from '../types';

export type RootStackParamList = {
  Welcome: undefined;
  DriverLogin: { role?: UserRole } | undefined;
  Register: { role: UserRole };
  DriverTabs: NavigatorScreenParams<DriverTabParamList> | undefined;
  SpaceDetail: { spaceId: string };
  Reserve: { spaceId: string };
  ActiveSession: { reservationId: string };
  Receipt: { reservationId: string };
  Favorites: undefined;
  Vehicles: undefined;
  EditVehicle: { vehicleId?: string }; // undefined = crear nuevo
  BusinessLogin: undefined;
  BusinessTabs: NavigatorScreenParams<BusinessTabParamList> | undefined;
  EditSpace: { spaceId?: string }; // undefined = crear nuevo
  ScanAccess: undefined;
  /** Chat de una reserva; `as` indica desde que lado se abre. */
  Chat: { reservationId: string; as: UserRole };
};

export type DriverTabParamList = {
  Search: undefined;
  Activity: undefined; // sesion activa si existe, si no historial -> Receipt
  Profile: undefined;
};

export type BusinessTabParamList = {
  Dashboard: undefined;
  MySpaces: undefined;
  Reservations: undefined;
  Earnings: undefined;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
