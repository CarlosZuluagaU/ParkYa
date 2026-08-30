import type { Vehicle } from '../../types';

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'veh-1',
    ownerId: 'driver-1',
    plate: 'KTG-472',
    type: 'car',
    brand: 'Mazda',
    model: '3',
    color: 'Gris',
    isDefault: true,
  },
  {
    id: 'veh-2',
    ownerId: 'driver-1',
    plate: 'XVL-11C',
    type: 'motorcycle',
    brand: 'Yamaha',
    model: 'FZ 2.0',
    color: 'Negro',
    isDefault: false,
  },
];
