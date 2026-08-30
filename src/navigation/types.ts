import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Welcome: undefined;
  DriverTabs: NavigatorScreenParams<DriverTabParamList> | undefined;
  SpaceDetail: { spaceId: string };
  Reserve: { spaceId: string };
  ActiveSession: { reservationId: string };
  Receipt: { reservationId: string };
  BusinessLogin: undefined;
  BusinessTabs: NavigatorScreenParams<BusinessTabParamList> | undefined;
  EditSpace: { spaceId?: string }; // undefined = crear nuevo
};

export type DriverTabParamList = {
  Search: undefined;
  Activity: undefined; // sesion activa si existe, si no historial -> Receipt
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
