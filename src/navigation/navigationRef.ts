import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootStackParamList } from './types';

/** Para navegar desde fuera de una pantalla (p. ej. al tocar un push). */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
