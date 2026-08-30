# ParkYa

Marketplace de dos lados para parqueaderos (app del **Conductor** + portal
**ParkYa Negocios**), en **una sola app Expo** con datos mock (sin backend).

Esta entrega fija la **arquitectura**: carpetas, modelos de datos, navegacion,
estado global (Zustand) y el design system "Jungle Vibe". Las 12 pantallas
existen como **placeholders navegables** para verificar los back-stacks; su UI
final se implementa despues.

## Correr el proyecto

```bash
npm install
npx expo start
```

Abrir en un **dev client** o en Expo Go (Android). El mapa
(`react-native-maps`) rinde completo solo en dev build; los placeholders no
dependen de el.

Comprobaciones:

```bash
npx tsc --noEmit      # tipos
npx expo-doctor       # deps / config
```

## Recorridos de verificacion

- **Conductor:** Welcome -> Buscar -> (abrir espacio) -> SpaceDetail ->
  Reserve -> ActiveSession -> Receipt -> "Volver al inicio".
- **Negocios:** Welcome -> "Tengo un negocio" -> Login (demo:
  `negocios@elpobladoparking.co` / `parkya`) -> Panel -> Mis espacios ->
  EditSpace (crear/editar) -> Reservas -> Ingresos.
- Editar un espacio en **EditSpace** (nombre/precio) y verlo cambiado en
  **Buscar** — confirma que `useSpacesStore` es la fuente compartida.
- Cambiar `mode` en `useThemeStore` (light/dark/system) y ver reaccionar a los
  componentes.

## Estructura

Ver [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Resumen:

| Carpeta | Rol |
|---|---|
| `src/navigation/` | `RootNavigator` (Native Stack) + `DriverTabs` + `BusinessTabs` + `types.ts` |
| `src/theme/` | tokens "Jungle Vibe" (`colors`, `typography`, `radii`, `spacing`, `shadows`) + `ThemeProvider`/`useTheme` |
| `src/components/` | design system (~22): `Button`, `Card`, `Chip`, `Input`, `StatusDot`, `PriceTag`, `Timer`, `GlowBackground`, `GlassPanel`, `ScreenContainer`, `SpaceMarker`, `Toast`, ... |
| `src/features/driver/` · `src/features/business/` | pantallas por perfil (placeholders) + sus componentes compuestos |
| `src/store/` | Zustand: `auth`, `theme`, `spaces`, `reservations`, `vehicles`, `location`, `search` |
| `src/services/` | capa mock con forma de API (`spacesService`, `reservationsService`, `authService`) + `services/mock/*` |
| `src/types/` | `Space`, `Reservation`, `Vehicle`, `AppUser` |
| `src/hooks/` | `useLoadFonts`, `useLocation`, `useLiveDuration` |
| `src/utils/` | `geo`, `currency` (COP), `date` |

## Desviaciones respecto al documento de arquitectura

1. **Fuentes:** se usan los paquetes `@expo-google-fonts/barlow-condensed` y
   `@expo-google-fonts/libre-franklin` en lugar de archivos `.ttf` en
   `assets/fonts/`. `useLoadFonts` registra las familias con los mismos
   nombres logicos que `theme/typography.ts` (`BarlowCondensed-Bold`, etc.),
   asi que el resto del codigo no cambia.
2. **Tab "Actividad" del Conductor:** el brief lista 6 pantallas de Conductor;
   la tab necesita un host, resuelto con `ActivityScreen` — no define UI de
   flujo nueva, solo enruta a `ActiveSession` / `Receipt`.

## Stack

Expo SDK 57 · React Native 0.86 · React 19 · TypeScript · React Navigation 7
(native-stack + bottom-tabs) · Zustand 5 (+ persist/AsyncStorage) ·
`react-native-maps` · `@gorhom/bottom-sheet` (+ gesture-handler, reanimated) ·
`expo-blur` · `expo-linear-gradient` · `expo-haptics` · `expo-location` ·
`date-fns` · `@expo/vector-icons`.
