# Arquitectura Frontend — ParkYa (React Native + Expo)

> Documento de referencia de la entrega. La estructura del repo implementa
> esta definicion. Ver `README.md` para las 2 desviaciones aplicadas.

## Contexto

ParkYa es un marketplace de dos lados (estilo Uber) para parqueaderos: la app
del **Conductor** (buscar/reservar/pagar un espacio) y el portal **ParkYa
Negocios** (el propietario administra sus espacios, reservas e ingresos).

Decision de diseno clave: **una sola app Expo**, no dos proyectos separados.
El "portal Negocios" es, en esta etapa (sin backend, datos mock), otro flujo
dentro de la misma app — comparte design system, tipos y store de `spaces`
con el lado Conductor (asi una edicion en "Editar espacio" se refleja al
instante en "Buscar"). Si mas adelante se separan, la carpeta `features/` ya
esta aislada por perfil y `theme/` + `components/` se pueden extraer a un
paquete compartido.

## 1. Estructura de carpetas

```
parkya/
  App.tsx                         # entry: providers + NavigationContainer
  app.json  babel.config.js  tsconfig.json
  assets/
  docs/ARCHITECTURE.md
  src/
    navigation/                   # RootNavigator + DriverTabs + BusinessTabs + types
    theme/                        # tokens "Jungle Vibe": colors/typography/radii/spacing/shadows
    components/                   # design system reutilizable (~22)
    features/
      _shared/PlaceholderScreen.tsx  # scaffolding; ya sin uso, las 12 pantallas tienen UI
      driver/screens/             # Welcome, Search, SpaceDetail, Reserve, ActiveSession, Receipt (+ Activity host de tab); extensiones: Profile, Vehicles, EditVehicle, Favorites
      driver/components/
      driver/useCurrentDriver.ts
      business/screens/           # Login, Dashboard, MySpaces, EditSpace, Reservations, Earnings
      business/components/
      business/useCurrentOwner.ts
    store/                        # Zustand: auth, theme, spaces, reservations, vehicles, favorites, location, search
    services/                     # capa mock con forma de "API" real (+ services/mock/*)
    types/                        # space, reservation, vehicle, user
    hooks/                        # useLoadFonts, useLocation, useLiveDuration
    utils/                        # geo, currency (COP), date
```

## 2. Modelos de datos (`src/types/`)

`Space` (tipo, status, `pricePerHour` COP, `totalSlots`/`availableSlots`,
`amenities`, `schedule`, `coordinates`), `Reservation` (status, tiempos
planeados vs reales, snapshot de precio, `subtotal`/`fees`/`total`,
`paymentMethod`), `Vehicle` (`plate`, `type`, `isDefault`), y usuarios
(`DriverProfile` | `OwnerProfile` = `AppUser`). Ver los archivos para el
detalle campo a campo; incluyen tambien mapas de etiquetas en espanol.

## 3. Navegacion (React Navigation)

Un unico **Native Stack raiz** (`headerShown: false`) con ambos flujos. Las
pantallas de detalle viven en el stack raiz para empujarse sobre las tab bars.

- **Conductor**: `Welcome` -> `DriverTabs` (*Buscar*, *Actividad*, *Perfil*) ->
  `SpaceDetail` -> `Reserve` -> `ActiveSession` -> `Receipt`. La tab
  *Actividad* (`ActivityScreen`) es solo un host: enruta a `ActiveSession` si
  hay sesion en curso, o lista el historial hacia `Receipt`. Desde *Perfil*
  cuelgan en el stack raiz `Favorites`, `Vehicles` y `EditVehicle` (crear si
  no llega `vehicleId`, editar si llega).
- **Negocios**: `Welcome` -> `BusinessLogin` -> `BusinessTabs` (*Panel*,
  *Mis espacios*, *Reservas*, *Ingresos*) -> `EditSpace` (crear si no llega
  `spaceId`, editar si llega).

`RootStackParamList` / `DriverTabParamList` / `BusinessTabParamList` en
`src/navigation/types.ts`. `useCurrentDriver` / `useCurrentOwner` resuelven el
usuario activo (con fallback al mock si aun no hay login).

## 4. Estado global (Zustand) vs. local

**Global (`src/store/`)** — fuente de verdad compartida; `persist` +
AsyncStorage donde aplica:

| Store | Contenido | Persist |
|---|---|---|
| `useAuthStore` | `user: AppUser \| null`, `loginOwner`, `enterAsDriver`, `logout` | si (solo `user`) |
| `useThemeStore` | `mode: 'light'\|'dark'\|'system'` | si |
| `useSpacesStore` | `Space[]` compartido; `addSpace`/`updateSpace`/`toggleStatus`; `getSpaceById`/`getSpacesByOwner`/`searchSpaces` | si |
| `useReservationsStore` | `Reservation[]`; `createReservation`/`checkIn`/`checkOut`/`cancel`; `getActiveForDriver`/`getHistoryForDriver`/`getForOwnerSpaces` | si |
| `useVehiclesStore` | `Vehicle[]`; CRUD + `getDefault(ownerId)` | si |
| `useFavoritesStore` | `spaceIds: string[]` del Conductor; `toggle`/`isFavorite`; sembrado desde `MOCK_DRIVER.favoriteSpaceIds` | si |
| `useLocationStore` | coords + permiso (lo alimenta `useLocation`) | no |
| `useSearchStore` | filtros + region de mapa + query en vivo | no |

**Local (`useState`/`useReducer` en pantalla):** formularios antes de guardar,
flags de UI (modal, acordeon, tab interno, loading puntual), region del mapa
durante el gesto (se sincroniza a `useSearchStore` al soltar), snap point del
sheet, y el tick del cronometro (`useLiveDuration`, el dato fuente
`checkInTime` es global). El id "seleccionado" viaja como **param de
navegacion**.

## 5. Componentes (`src/components/`)

Base de tema: `ThemeProvider`/`useTheme`, `GlowBackground` (blobs verde/dorado),
`GlassPanel` (`expo-blur`). Primitivos: `Text` (variantes tipograficas),
`Button` (primary/secondary/ghost/danger, pildora, loading, icono, sombra
tintada), `IconButton`, `Card` (radio 20, elevacion tintada), `Chip`,
`StatusDot` (+ `statusColor`/`statusLabel`), `SegmentedControl`, `Input`
(radio 16, label, error), `Badge`, `Avatar`, `Divider`, `EmptyState`,
`PriceTag` (cifras tabulares COP), `Timer`, `ListItem`, `KpiStatCard`,
`SpaceMarker` (pin para `react-native-maps`), `Toast` (`ToastProvider` +
`useToast()`), `ScreenContainer`.

## Verificacion

1. Las 12 pantallas del brief mapean 1:1 a `features/*/screens/*` y a rutas de
   `RootStackParamList` / tab param lists. Extensiones fuera del brief: tab
   *Perfil* + `Vehicles` / `EditVehicle` / `Favorites` (ajustes del Conductor).
2. Cada tipo cubre lo que las pantallas muestran/editan.
3. `npx expo start` y recorrer los dos flujos completos sin back-stacks rotos.
