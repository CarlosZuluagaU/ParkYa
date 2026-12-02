import type { Space } from '../../types';
import { EMPTY_AMENITIES } from '../../types';

const now = '2026-08-01T12:00:00.000Z';

type ExtraSpaceInput = Pick<
  Space,
  'name' | 'address' | 'type' | 'pricePerHour' | 'totalSlots' | 'availableSlots'
> & {
  n: number;
  lat: number;
  lng: number;
  description: string;
  amenities?: Partial<Space['amenities']>;
  pricePerDay?: number;
  rating: number;
  reviewsCount: number;
  schedule?: Space['schedule'];
};

/** Atajo para los parqueaderos extra del mapa (todos de owner-2). */
function extraSpace(i: ExtraSpaceInput): Space {
  return {
    id: `space-${i.n}`,
    ownerId: 'owner-2',
    name: i.name,
    description: i.description,
    address: i.address,
    coordinates: { latitude: i.lat, longitude: i.lng },
    type: i.type,
    status: i.availableSlots > 0 ? 'available' : 'occupied',
    pricePerHour: i.pricePerHour,
    pricePerDay: i.pricePerDay,
    totalSlots: i.totalSlots,
    availableSlots: i.availableSlots,
    amenities: { ...EMPTY_AMENITIES, ...i.amenities },
    photos: [`https://picsum.photos/seed/parkya-space-${i.n}/800/500`],
    rating: i.rating,
    reviewsCount: i.reviewsCount,
    schedule: i.schedule ?? { open: '06:00', close: '22:00', is24h: false },
    createdAt: '2026-05-10T10:00:00.000Z',
    updatedAt: now,
  };
}

const H24 = { open: '00:00', close: '00:00', is24h: true };

/** Parqueaderos extra alrededor de Rionegro (Antioquia) para poblar el mapa. */
const EXTRA_SPACES: ExtraSpaceInput[] = [
  { n: 7, name: 'Centro Comercial Cordoba', lat: 6.1545, lng: -75.376, address: 'Cl. 49 #52-30, Rionegro', type: 'garage', pricePerHour: 4000, pricePerDay: 28000, totalSlots: 200, availableSlots: 87, description: 'Parqueadero del centro comercial con acceso por la Cl. 49.', amenities: { covered: true, security247: true, cctv: true, disabledAccess: true }, rating: 4.5, reviewsCount: 512, schedule: H24 },
  { n: 8, name: 'Llanogrande Plaza', lat: 6.13, lng: -75.403, address: 'Km 1 Via Llanogrande, Rionegro', type: 'garage', pricePerHour: 3600, pricePerDay: 25000, totalSlots: 350, availableSlots: 142, description: 'Amplio parqueadero con cargadores electricos en el nivel P1.', amenities: { covered: true, security247: true, cctv: true, evCharger: true, disabledAccess: true }, rating: 4.6, reviewsCount: 731, schedule: { open: '08:00', close: '23:00', is24h: false } },
  { n: 9, name: 'Plaza de la Libertad', lat: 6.1549, lng: -75.3741, address: 'Cra. 50 #49-10, Rionegro', type: 'uncovered', pricePerHour: 3200, totalSlots: 30, availableSlots: 9, description: 'Lote descubierto frente a la plaza, a una cuadra del parque principal.', amenities: { cctv: true }, rating: 4.0, reviewsCount: 158 },
  { n: 10, name: 'Torre Medica San Nicolas', lat: 6.1485, lng: -75.3782, address: 'Cl. 43 #57-20, Rionegro', type: 'covered', pricePerHour: 5500, pricePerDay: 38000, totalSlots: 160, availableSlots: 41, description: 'Torre de consultorios con valet parking entre semana.', amenities: { covered: true, security247: true, cctv: true, evCharger: true }, rating: 4.7, reviewsCount: 289, schedule: H24 },
  { n: 11, name: 'Santa Ana - Cra 55', lat: 6.1525, lng: -75.379, address: 'Cra. 55 #45-30, Santa Ana, Rionegro', type: 'garage', pricePerHour: 3000, pricePerDay: 20000, totalSlots: 12, availableSlots: 4, description: 'Garaje de casa con portero, ideal para dejar el carro todo el dia.', amenities: { covered: true, security247: true }, rating: 4.3, reviewsCount: 37 },
  { n: 12, name: 'Calle del Comercio - Cra 51', lat: 6.1538, lng: -75.3755, address: 'Cra. 51 #47-60, Rionegro', type: 'street', pricePerHour: 2200, totalSlots: 10, availableSlots: 6, description: 'Zona de parqueo regulado en via con auxiliar de transito.', rating: 3.6, reviewsCount: 22, schedule: { open: '07:00', close: '19:00', is24h: false } },
  { n: 13, name: 'El Carmen - Cl 47', lat: 6.153, lng: -75.3705, address: 'Cl. 47 #45-80, El Carmen, Rionegro', type: 'covered', pricePerHour: 4200, pricePerDay: 30000, totalSlots: 22, availableSlots: 0, description: 'Edificio de parqueo cubierto con lavado express.', amenities: { covered: true, cctv: true, carWash: true }, rating: 4.2, reviewsCount: 74 },
  { n: 14, name: 'Universidad Catolica de Oriente', lat: 6.1465, lng: -75.3795, address: 'Cra. 46 #40B-50, Rionegro', type: 'uncovered', pricePerHour: 2800, totalSlots: 60, availableSlots: 23, description: 'Parqueadero para visitantes junto a la porteria principal.', amenities: { cctv: true, security247: true, disabledAccess: true }, rating: 4.1, reviewsCount: 203, schedule: { open: '06:00', close: '21:00', is24h: false } },
  { n: 15, name: 'Via Aeropuerto - Park & Ride', lat: 6.161, lng: -75.395, address: 'Via Aeropuerto JMC Km 2, Rionegro', type: 'uncovered', pricePerHour: 2500, pricePerDay: 15000, totalSlots: 45, availableSlots: 18, description: 'Park & ride: deja el carro y toma el bus al aeropuerto.', amenities: { cctv: true }, rating: 3.9, reviewsCount: 119, schedule: { open: '05:00', close: '23:00', is24h: false } },
  { n: 16, name: 'San Antonio de Pereira - Parque', lat: 6.1215, lng: -75.386, address: 'Cl. 33 #44-20, San Antonio de Pereira, Rionegro', type: 'garage', pricePerHour: 3400, pricePerDay: 22000, totalSlots: 90, availableSlots: 31, description: 'Parqueadero junto al parque de San Antonio, famoso por sus postres.', amenities: { covered: true, security247: true, cctv: true }, rating: 4.0, reviewsCount: 266, schedule: { open: '08:00', close: '20:00', is24h: false } },
  { n: 17, name: 'Aeropuerto JMC - Parqueadero', lat: 6.1672, lng: -75.4265, address: 'Aeropuerto Jose Maria Cordova, Rionegro', type: 'garage', pricePerHour: 3700, pricePerDay: 25000, totalSlots: 280, availableSlots: 96, description: 'Parqueadero cubierto del aeropuerto con acceso a movilidad reducida.', amenities: { covered: true, security247: true, cctv: true, disabledAccess: true }, rating: 4.3, reviewsCount: 418, schedule: { open: '07:00', close: '22:00', is24h: false } },
  { n: 18, name: 'Zona Industrial - Cl 38', lat: 6.144, lng: -75.382, address: 'Cl. 38 #60-12, Rionegro', type: 'uncovered', pricePerHour: 2600, pricePerDay: 16000, totalSlots: 35, availableSlots: 14, description: 'Lote economico en zona de bodegas y oficinas.', amenities: { security247: true }, rating: 3.7, reviewsCount: 58 },
  { n: 19, name: 'Coliseo Municipal', lat: 6.157, lng: -75.3785, address: 'Cra. 54 #50-10, Rionegro', type: 'street', pricePerHour: 2000, totalSlots: 14, availableSlots: 5, description: 'Celdas en via junto al coliseo y la ciclorruta.', rating: 3.5, reviewsCount: 31, schedule: { open: '06:00', close: '20:00', is24h: false } },
  { n: 20, name: 'Clinica Somer', lat: 6.1455, lng: -75.377, address: 'Cl. 38 #54A-35, Rionegro', type: 'covered', pricePerHour: 4800, pricePerDay: 33000, totalSlots: 75, availableSlots: 19, description: 'Parqueadero cubierto 24 horas con cargadores electricos.', amenities: { covered: true, security247: true, cctv: true, evCharger: true, disabledAccess: true }, rating: 4.6, reviewsCount: 177, schedule: H24 },
  { n: 21, name: 'Llanogrande - Via Las Palmas', lat: 6.1235, lng: -75.412, address: 'Km 3 Via Llanogrande, Rionegro', type: 'garage', pricePerHour: 4500, pricePerDay: 30000, totalSlots: 50, availableSlots: 16, description: 'Mall de restaurantes con lavado de autos mientras comes.', amenities: { covered: true, cctv: true, carWash: true }, rating: 4.4, reviewsCount: 92, schedule: { open: '09:00', close: '23:00', is24h: false } },
  { n: 22, name: 'Cuatro Esquinas - Cra 49', lat: 6.15, lng: -75.3735, address: 'Cra. 49 #44-40, Cuatro Esquinas, Rionegro', type: 'garage', pricePerHour: 3300, pricePerDay: 21000, totalSlots: 8, availableSlots: 3, description: 'Garaje en edificio residencial, entrada con control de acceso.', amenities: { covered: true, security247: true, cctv: true }, rating: 4.5, reviewsCount: 19 },
];

export const MOCK_SPACES: Space[] = [
  {
    id: 'space-1',
    ownerId: 'owner-1',
    name: 'Rionegro - Parque Principal',
    description:
      'Parqueadero cubierto a media cuadra del parque principal y la Catedral San Nicolas.',
    address: 'Cl. 49 #50-25, Centro, Rionegro',
    coordinates: { latitude: 6.1553, longitude: -75.3746 },
    type: 'covered',
    status: 'available',
    pricePerHour: 4500,
    pricePerDay: 32000,
    totalSlots: 40,
    availableSlots: 12,
    amenities: {
      ...EMPTY_AMENITIES,
      covered: true,
      security247: true,
      cctv: true,
    },
    photos: ['https://picsum.photos/seed/parkya-space-1/800/500'],
    rating: 4.6,
    reviewsCount: 214,
    schedule: { open: '06:00', close: '02:00', is24h: false },
    createdAt: '2025-11-05T10:00:00.000Z',
    updatedAt: now,
  },
  {
    id: 'space-2',
    ownerId: 'owner-1',
    name: 'San Nicolas CC - Sotano 1',
    description: 'Celdas amplias dentro del centro comercial, acceso directo por ascensor.',
    address: 'Cl. 43 #54-139, Rionegro',
    coordinates: { latitude: 6.1492, longitude: -75.3768 },
    type: 'garage',
    status: 'available',
    pricePerHour: 3800,
    pricePerDay: 26000,
    totalSlots: 120,
    availableSlots: 54,
    amenities: {
      ...EMPTY_AMENITIES,
      covered: true,
      security247: true,
      cctv: true,
      evCharger: true,
      disabledAccess: true,
    },
    photos: ['https://picsum.photos/seed/parkya-space-2/800/500'],
    rating: 4.4,
    reviewsCount: 389,
    schedule: { open: '00:00', close: '00:00', is24h: true },
    createdAt: '2025-12-01T09:00:00.000Z',
    updatedAt: now,
  },
  {
    id: 'space-3',
    ownerId: 'owner-1',
    name: 'Terminal de Transporte Rionegro',
    description:
      'Lote descubierto junto a la terminal, tarifa economica por hora.',
    address: 'Cra. 52 #47-30, Rionegro',
    coordinates: { latitude: 6.1517, longitude: -75.3762 },
    type: 'uncovered',
    status: 'reserved',
    pricePerHour: 3000,
    totalSlots: 25,
    availableSlots: 3,
    amenities: { ...EMPTY_AMENITIES, cctv: true },
    photos: ['https://picsum.photos/seed/parkya-space-3/800/500'],
    rating: 4.1,
    reviewsCount: 96,
    schedule: { open: '07:00', close: '20:00', is24h: false },
    createdAt: '2026-02-14T11:00:00.000Z',
    updatedAt: now,
  },
  {
    id: 'space-4',
    ownerId: 'owner-2',
    name: 'Calle 50 - Zona Centro',
    description:
      'Celda en via regulada a dos cuadras del parque principal.',
    address: 'Cl. 50 #48-20, Rionegro',
    coordinates: { latitude: 6.156, longitude: -75.3728 },
    type: 'street',
    status: 'available',
    pricePerHour: 2500,
    totalSlots: 8,
    availableSlots: 2,
    amenities: { ...EMPTY_AMENITIES },
    photos: ['https://picsum.photos/seed/parkya-space-4/800/500'],
    rating: 3.8,
    reviewsCount: 41,
    schedule: { open: '06:00', close: '19:00', is24h: false },
    createdAt: '2026-03-12T08:30:00.000Z',
    updatedAt: now,
  },
  {
    id: 'space-5',
    ownerId: 'owner-2',
    name: 'El Porvenir - Cra 45',
    description: 'Garaje residencial con vigilancia, cupo para 6 vehiculos.',
    address: 'Cl. 41 #45-12, El Porvenir, Rionegro',
    coordinates: { latitude: 6.145, longitude: -75.37 },
    type: 'garage',
    status: 'occupied',
    pricePerHour: 3500,
    pricePerDay: 24000,
    totalSlots: 6,
    availableSlots: 0,
    amenities: {
      ...EMPTY_AMENITIES,
      covered: true,
      security247: true,
      carWash: true,
    },
    photos: ['https://picsum.photos/seed/parkya-space-5/800/500'],
    rating: 4.7,
    reviewsCount: 63,
    schedule: { open: '05:00', close: '23:00', is24h: false },
    createdAt: '2026-04-02T15:00:00.000Z',
    updatedAt: now,
  },
  {
    id: 'space-6',
    ownerId: 'owner-1',
    name: 'Hospital San Juan de Dios',
    description: 'Parqueadero cubierto con cargador electrico y lavado express.',
    address: 'Cra. 48 #56-40, Rionegro',
    coordinates: { latitude: 6.1595, longitude: -75.3735 },
    type: 'covered',
    status: 'disabled',
    pricePerHour: 5000,
    pricePerDay: 36000,
    totalSlots: 18,
    availableSlots: 0,
    amenities: {
      ...EMPTY_AMENITIES,
      covered: true,
      cctv: true,
      evCharger: true,
      carWash: true,
      disabledAccess: true,
    },
    photos: ['https://picsum.photos/seed/parkya-space-6/800/500'],
    rating: 4.5,
    reviewsCount: 128,
    schedule: { open: '07:00', close: '21:00', is24h: false },
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: now,
  },
  ...EXTRA_SPACES.map(extraSpace),
];

/** Region inicial del mapa (centro de Rionegro, Antioquia). */
export const DEFAULT_MAP_REGION = {
  latitude: 6.153,
  longitude: -75.376,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
};
