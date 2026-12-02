import type { AppUser, DriverProfile, OwnerProfile } from '../../types';

export const MOCK_DRIVER: DriverProfile = {
  id: 'driver-1',
  fullName: 'Samuel Botero',
  email: 'samuel@parkya.co',
  phone: '+57 300 111 2233',
  avatarUrl: 'https://i.pravatar.cc/200?img=12',
  role: 'driver',
  createdAt: '2026-01-15T09:00:00.000Z',
  vehicleIds: ['veh-1', 'veh-2'],
  favoriteSpaceIds: ['space-2'],
};

export const MOCK_OWNER: OwnerProfile = {
  id: 'owner-1',
  fullName: 'Marcela Restrepo',
  email: 'negocios@elpobladoparking.co',
  phone: '+57 301 555 8899',
  avatarUrl: 'https://i.pravatar.cc/200?img=45',
  role: 'owner',
  createdAt: '2025-11-02T14:30:00.000Z',
  businessName: 'Parqueaderos El Poblado',
  spaceIds: ['space-1', 'space-2', 'space-3', 'space-6'],
  bankAccount: {
    bankName: 'Bancolombia',
    accountNumber: '****4821',
    accountType: 'savings',
  },
};

export const MOCK_OWNER_2: OwnerProfile = {
  id: 'owner-2',
  fullName: 'Julian Gomez',
  email: 'contacto@laestacionparking.co',
  phone: '+57 314 222 7766',
  role: 'owner',
  createdAt: '2026-03-10T08:00:00.000Z',
  businessName: 'Parking La Estacion',
  spaceIds: [
    'space-4', 'space-5', 'space-7', 'space-8', 'space-9', 'space-10', 'space-11',
    'space-12', 'space-13', 'space-14', 'space-15', 'space-16', 'space-17',
    'space-18', 'space-19', 'space-20', 'space-21', 'space-22',
  ],
};

export const MOCK_USERS: AppUser[] = [
  MOCK_DRIVER,
  MOCK_OWNER,
  MOCK_OWNER_2,
];

/** Credenciales de demo para el login mock de Negocios. */
export const MOCK_CREDENTIALS: Record<string, { password: string; userId: string }> = {
  'negocios@elpobladoparking.co': { password: 'parkya', userId: 'owner-1' },
  'contacto@laestacionparking.co': { password: 'parkya', userId: 'owner-2' },
};
