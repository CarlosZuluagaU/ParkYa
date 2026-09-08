import React, { useMemo } from 'react';
import { View, ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { hashSeed } from '../utils/hash';

export interface AccessCodeProps {
  size?: number;
  /** Semilla para que el patron sea estable entre renders (p. ej. el id de la reserva). */
  seed?: string;
  style?: ViewStyle;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Codigo de acceso estilo QR: puramente decorativo, no es un QR real
 * (misma idea que el mockup, que genera un patron aleatorio). Sirve para
 * mostrar "algo que se escanea en la caseta de salida".
 */
export function AccessCode({ size = 150, seed = 'parkya', style }: AccessCodeProps) {
  const theme = useTheme();
  const n = 13;
  const cell = size / n;

  const filled = useMemo(() => {
    const rand = seededRandom(hashSeed(seed));
    const grid: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const inFinderTL = r < 4 && c < 4;
        const inFinderTR = r < 4 && c >= n - 4;
        const inFinderBL = r >= n - 4 && c < 4;
        if (inFinderTL || inFinderTR || inFinderBL) continue;
        grid[r][c] = rand() > 0.58;
      }
    }
    return grid;
  }, [seed]);

  const finder = (top: number, left: number) => (
    <View
      key={`${top}-${left}`}
      style={{
        position: 'absolute',
        top,
        left,
        width: cell * 4,
        height: cell * 4,
        backgroundColor: theme.colors.text,
        borderRadius: 3,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: cell * 2,
          height: cell * 2,
          backgroundColor: '#FFFFFF',
          borderRadius: 2,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: cell,
            height: cell,
            backgroundColor: theme.colors.text,
            borderRadius: 1,
          }}
        />
      </View>
    </View>
  );

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          backgroundColor: '#FFFFFF',
          borderRadius: 18,
          padding: 10,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View style={{ flex: 1 }}>
        {filled.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <View
                key={`${r}-${c}`}
                style={{
                  position: 'absolute',
                  top: r * cell,
                  left: c * cell,
                  width: cell * 0.85,
                  height: cell * 0.85,
                  backgroundColor: theme.colors.text,
                  borderRadius: 1,
                }}
              />
            ) : null,
          ),
        )}
        {finder(0, 0)}
        {finder(0, (n - 4) * cell)}
        {finder((n - 4) * cell, 0)}
      </View>
    </View>
  );
}
