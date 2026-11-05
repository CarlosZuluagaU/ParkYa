const PREFIX = 'PARKYA:';

/** Contenido del QR de acceso para una reserva. */
export function encodeAccessCode(reservationId: string): string {
  return `${PREFIX}${reservationId}`;
}

/** Devuelve el id de la reserva, o `null` si el QR no es de ParkYa. */
export function parseAccessCode(data: string): string | null {
  if (!data.startsWith(PREFIX)) return null;
  const id = data.slice(PREFIX.length).trim();
  return id.length > 0 ? id : null;
}
