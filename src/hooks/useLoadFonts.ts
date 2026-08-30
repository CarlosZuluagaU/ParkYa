import { useFonts } from 'expo-font';
import {
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
} from '@expo-google-fonts/barlow-condensed';
import {
  LibreFranklin_400Regular,
  LibreFranklin_500Medium,
  LibreFranklin_600SemiBold,
  LibreFranklin_700Bold,
} from '@expo-google-fonts/libre-franklin';

import { fontFamily } from '../theme/typography';

/**
 * Carga las familias con los MISMOS keys logicos que usa `theme/typography.ts`.
 * (Se usan los paquetes @expo-google-fonts en vez de .ttf locales.)
 */
export function useLoadFonts(): boolean {
  const [loaded, error] = useFonts({
    [fontFamily.displayBold]: BarlowCondensed_700Bold,
    [fontFamily.displayExtraBold]: BarlowCondensed_800ExtraBold,
    [fontFamily.bodyRegular]: LibreFranklin_400Regular,
    [fontFamily.bodyMedium]: LibreFranklin_500Medium,
    [fontFamily.bodySemiBold]: LibreFranklin_600SemiBold,
    [fontFamily.bodyBold]: LibreFranklin_700Bold,
  });

  // Si fallan las fuentes, no bloqueamos la app (cae a la fuente del sistema).
  return loaded || !!error;
}
