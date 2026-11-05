import { useEffect, useState } from 'react';

/**
 * Segundos que faltan para `untilIso` (0 si ya paso o no hay fecha),
 * re-renderizando cada segundo mientras quede tiempo.
 */
export function useCountdown(untilIso: string | undefined): number {
  const [seconds, setSeconds] = useState(() => remaining(untilIso));

  useEffect(() => {
    setSeconds(remaining(untilIso));
    if (!untilIso) return;
    const id = setInterval(() => {
      const left = remaining(untilIso);
      setSeconds(left);
      if (left === 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [untilIso]);

  return seconds;
}

function remaining(untilIso: string | undefined): number {
  if (!untilIso) return 0;
  return Math.max(0, Math.ceil((new Date(untilIso).getTime() - Date.now()) / 1000));
}
