# Backend de ParkYa (Supabase)

Sin configurar, la app corre en **modo demo** con datos locales. Para activar
el backend:

1. Crea un proyecto en <https://supabase.com>.
2. En **SQL Editor**, pega y ejecuta `schema.sql`, despues `availability.sql`
   y por ultimo `chat.sql`.
3. En **Authentication > Sign In / Providers > Email**, desactiva
   *Confirm email* mientras desarrollas (si queda activo, cada cuenta nueva
   debe confirmar el correo antes de poder entrar).
4. Copia `.env.example` a `.env` y llena `EXPO_PUBLIC_SUPABASE_URL` y
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings > API Keys).
   Nunca pongas la llave `secret` / `service_role` en la app.
5. Reinicia Expo limpiando cache: `npx expo start -c`.
6. En la app, registra una cuenta de negocio ("Tengo un negocio" > Registralo).
7. Opcional: ejecuta `seed.sql` en el SQL Editor para cargar 6 parqueaderos de
   demostracion a nombre de esa cuenta.

## Como esta armado

- `profiles` se crea solo al registrarse (trigger sobre `auth.users`).
- Las reservas no se pueden escribir directo desde la app: todo pasa por
  funciones (`create_reservation`, `check_in_reservation`,
  `check_out_reservation`, `cancel_reservation`, `extend_reservation`,
  `confirm_reservation`) que validan quien llama y calculan precios y cupos.
  Solo el dueno del espacio puede registrar entrada y salida.
- `reservations` y `spaces` se publican por tiempo real.
- Cupos: reservar descuenta uno; cancelar, vencer o registrar la salida lo
  devuelve. El estado del espacio pasa solo a "ocupado" cuando llega a 0.
- Una reserva sin entrada registrada se vence a los 15 minutos
  (`expires_at`). Lo revisa `pg_cron` cada minuto con
  `expire_stale_reservations()`. Si cambias el plazo, cambia tambien
  `ARRIVAL_GRACE_MINUTES` en `src/types/reservation.ts`.
- Chat (`chat.sql`): cada reserva tiene su conversacion entre el conductor y
  el dueno del espacio. Solo ellos dos leen y escriben (`messages` con RLS via
  `is_reservation_participant`). Los mensajes no se editan; `read_at` lo pone
  `mark_messages_read` y llega al otro lado por tiempo real.
