-- ParkYa: chat en vivo entre el conductor y el negocio de cada reserva.
-- Ejecutar en el SQL Editor DESPUES de `schema.sql` y `availability.sql`.
-- Se puede volver a ejecutar sin problema.

-- ---------------------------------------------------------------------------
-- Mensajes: cada conversacion es una reserva (conductor <-> dueno del espacio)
-- ---------------------------------------------------------------------------

create table if not exists public.messages (
  -- El cliente genera el id para poder mostrar el mensaje antes de que llegue
  -- la confirmacion y no duplicarlo cuando llega por tiempo real.
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations (id) on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists messages_reservation_idx
  on public.messages (reservation_id, created_at);

-- ---------------------------------------------------------------------------
-- Quien participa en la conversacion de una reserva
-- ---------------------------------------------------------------------------

create or replace function public.is_reservation_participant(p_reservation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.reservations r
    join public.spaces s on s.id = r.space_id
    where r.id = p_reservation_id
      and (r.driver_id = auth.uid() or s.owner_id = auth.uid())
  );
$$;

revoke execute on function public.is_reservation_participant(uuid) from public, anon;
grant execute on function public.is_reservation_participant(uuid) to authenticated;

-- Se puede escribir mientras la reserva esta abierta y hasta 24 h despues de
-- la salida (p. ej. por un objeto olvidado). Igual que `canChat` en la app.
create or replace function public.is_reservation_chat_open(p_reservation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.reservations r
    where r.id = p_reservation_id
      and (
        r.status in ('pending', 'confirmed', 'active')
        or (r.status = 'completed' and r.check_out_time > now() - interval '24 hours')
      )
  );
$$;

revoke execute on function public.is_reservation_chat_open(uuid) from public, anon;
grant execute on function public.is_reservation_chat_open(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Seguridad por fila
-- ---------------------------------------------------------------------------

alter table public.messages enable row level security;

drop policy if exists "mensajes: leer participantes" on public.messages;
create policy "mensajes: leer participantes" on public.messages
  for select to authenticated
  using ((select public.is_reservation_participant(reservation_id)));

drop policy if exists "mensajes: enviar participantes" on public.messages;
create policy "mensajes: enviar participantes" on public.messages
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and (select public.is_reservation_participant(reservation_id))
    and (select public.is_reservation_chat_open(reservation_id))
  );

-- Los mensajes no se editan ni se borran desde la app. Marcar como leido pasa
-- por `mark_messages_read`, que solo toca los mensajes recibidos.
revoke update, delete on public.messages from authenticated;

create or replace function public.mark_messages_read(p_reservation_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if not public.is_reservation_participant(p_reservation_id) then
    raise exception 'No participas en esta conversacion.';
  end if;

  update public.messages
    set read_at = now()
    where reservation_id = p_reservation_id
      and sender_id <> auth.uid()
      and read_at is null;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.mark_messages_read(uuid) from public, anon;
grant execute on function public.mark_messages_read(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Tiempo real: los mensajes nuevos y los "leido" llegan al instante
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
