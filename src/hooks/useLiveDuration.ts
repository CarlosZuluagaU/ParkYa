import { useEffect, useRef, useState } from 'react';

/**
 * Devuelve los segundos transcurridos desde `sinceIso`, re-renderizando cada
 * `intervalMs`. El dato "fuente" (checkInTime) vive en el store global; este
 * hook solo produce el tick local para la UI del cronometro.
 */
export function useLiveDuration(
  sinceIso: string | undefined,
  intervalMs = 1000,
): number {
  const [seconds, setSeconds] = useState(() => computeSeconds(sinceIso));
  const savedSince = useRef(sinceIso);
  savedSince.current = sinceIso;

  useEffect(() => {
    if (!sinceIso) return;
    setSeconds(computeSeconds(sinceIso));
    const id = setInterval(() => {
      setSeconds(computeSeconds(savedSince.current));
    }, intervalMs);
    return () => clearInterval(id);
  }, [sinceIso, intervalMs]);

  return seconds;
}

function computeSeconds(sinceIso: string | undefined): number {
  if (!sinceIso) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(sinceIso).getTime()) / 1000));
}
