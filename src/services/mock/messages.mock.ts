import type { ChatMessage } from '../../types';

/** res-4: el conductor de la reserva pendiente de owner-1 escribio antes de llegar. */
export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    reservationId: 'res-4',
    senderId: 'driver-9',
    body: 'Hola, voy en una camioneta alta. ¿Cabe en el parqueadero cubierto?',
    createdAt: '2026-11-05T11:07:00.000Z',
  },
];

/** Respuestas simuladas en modo demo, segun quien responde. */
export const DEMO_REPLIES: Record<'driver' | 'owner', string[]> = {
  owner: [
    '¡Hola! Claro que si, te esperamos en la entrada principal.',
    'Perfecto. Muestra tu codigo QR en la caseta y te asignamos el cupo.',
    'Entendido, cualquier cosa nos escribes por aqui.',
  ],
  driver: [
    'Gracias, voy en camino.',
    'Listo, llego en unos 10 minutos.',
    'Perfecto, muchas gracias.',
  ],
};
