import { format, formatDistanceStrict } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatTime(iso: string): string {
  return format(new Date(iso), 'h:mm a', { locale: es });
}

export function formatDayMonth(iso: string): string {
  return format(new Date(iso), "d 'de' MMM", { locale: es });
}

export function formatDateTime(iso: string): string {
  return format(new Date(iso), "d MMM, h:mm a", { locale: es });
}

/** "2 h 38 min" a partir de minutos. */
export function formatDurationFromMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

/** "hh:mm:ss" para el cronometro en vivo. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
}

export function relativeFromNow(iso: string): string {
  return formatDistanceStrict(new Date(iso), new Date(), {
    locale: es,
    addSuffix: true,
  });
}
