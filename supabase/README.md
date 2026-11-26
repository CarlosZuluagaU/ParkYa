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
- Push del chat (`push.sql`): cada mensaje nuevo dispara `notify_message_push`,
  que con `pg_net` le pide a Expo (`exp.host/--/api/v2/push/send`) avisar a
  los dispositivos del destinatario (`push_tokens`). La app registra el token
  al iniciar sesion (`register_push_token`) y lo quita al cerrarla. Si Expo
  falla, el mensaje se guarda igual.

## Activar las notificaciones push

En **Expo Go para Android no hay push** (desde SDK 53): se necesita un APK
propio de la app. Pasos (una sola vez):

1. En el SQL Editor ejecuta `push.sql` (despues de `chat.sql`).
2. Cuenta de Expo: `npx eas-cli login` y luego `npx eas-cli init`. Esto crea el
   proyecto en expo.dev y escribe su `projectId` en `app.json`
   (`extra.eas.projectId`), que la app necesita para pedir el token.
3. Firebase (lo usa Android para entregar los push):
   - En <https://console.firebase.google.com> crea un proyecto y agrega una
     app **Android** con el paquete `com.parkya.app`.
   - Descarga `google-services.json` y dejalo en la raiz del proyecto
     (`app.config.js` lo detecta solo). Este archivo si puede ir al repo.
   - En Firebase > Configuracion del proyecto > Cuentas de servicio >
     **Generar nueva clave privada**. Sube ese JSON a Expo:
     `npx eas-cli credentials` > Android > production > Google Service
     Account > *Push Notifications (FCM V1)* > Upload. **No** lo subas al repo.
4. Variables de Supabase para el build en la nube (el `.env` no se sube):
   `npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value <url> --visibility plaintext`
   y lo mismo con `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
5. Genera el APK: `npx eas-cli build -p android --profile preview`. Al
   terminar da un enlace/QR para instalarlo en cada telefono.

Para probar: entra en cada telefono (acepta el permiso de notificaciones),
cierra la app en uno y escribele desde el otro. Tocar el aviso abre el chat.
Con la app abierta en ese mismo chat no se muestra aviso.
