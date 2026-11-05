import React from 'react';
import { View, ViewStyle } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { encodeAccessCode } from '../utils/accessCode';

export interface AccessCodeProps {
  size?: number;
  /** Valor codificado en el QR (p. ej. el id de la reserva). */
  seed?: string;
  style?: ViewStyle;
}

/**
 * Codigo de acceso real (QR escaneable) que la caseta de salida puede leer
 * para validar la reserva. El fondo es blanco fijo por contraste de scanner,
 * sin depender del tema de la app.
 */
export function AccessCode({ size = 150, seed = 'parkya', style }: AccessCodeProps) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          backgroundColor: '#FFFFFF',
          borderRadius: 18,
          padding: 10,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <QRCode
        value={encodeAccessCode(seed)}
        size={size - 20}
        backgroundColor="#FFFFFF"
        color="#040F0F"
      />
    </View>
  );
}
