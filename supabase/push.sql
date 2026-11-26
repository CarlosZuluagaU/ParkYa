-- ParkYa: notificaciones push del chat (app cerrada o en segundo plano).
-- Ejecutar en el SQL Editor DESPUES de `chat.sql`. Se puede volver a ejecutar.
--
-- Cada mensaje nuevo dispara una peticion al servicio de push de Expo
-- (https://exp.host/--/api/v2/push/send) con los tokens del destinatario.
-- La peticion sale con `pg_net`, en segundo plano: si Expo falla, el mensaje
-- se guarda igual.

create extension if not exists pg_net;

-- ---------------------------------------------------------------------------
-- Tokens de push por dispositivo
-- ---------------------------------------------------------------------------

create table if not exists public.push_tokens (
  -- Un token identifica un dispositivo; si alli entra otra cuenta, pasa a ella.
  token text primary key check (token like 'ExponentPushToken[%' or token like 'ExpoPushToken[%'),
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('android', 'ios')),
  updated_at timestamptz not null default now()
);

create index if not exists push_tokens_user_idx on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;

drop policy if exists "push: ver propios" on public.push_tokens;
create policy "push: ver propios" on public.push_tokens
  for select to authenticated using (user_id = (select auth.uid()));

-- Escribir solo por estas funciones: un token puede venir de otra cuenta
-- (cerro sesion y entro otra persona en el mismo telefono).
revoke insert, update, delete on public.push_tokens from authenticated, anon;

create or replace function public.register_push_token(p_token text, p_platform text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesion.';
  end if;
  insert into public.push_tokens (token, user_id, platform, updated_at)
  values (p_token, auth.uid(), p_platform, now())
  on conflict (token) do update
    set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
end;
$$;

create or replace function public.unregister_push_token(p_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
$$;

revoke execute on function public.register_push_token(text, text) from public, anon;
revoke execute on function public.unregister_push_token(text) from public, anon;
grant execute on function public.register_push_token(text, text) to authenticated;
grant execute on function public.unregister_push_token(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Enviar el push al destinatario de cada mensaje
-- ---------------------------------------------------------------------------

create or replace function public.notify_message_push()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_res public.reservations;
  v_space public.spaces;
  v_to uuid;
  v_as text;
  v_title text;
  v_body text;
  v_payload jsonb;
begin
  select * into v_res from public.reservations where id = new.reservation_id;
  select * into v_space from public.spaces where id = v_res.space_id;
  if v_res.id is null or v_space.id is null then
    return new;
  end if;

  -- `as` es el lado desde el que el destinatario abre el chat en la app.
  if new.sender_id = v_res.driver_id then
    v_to := v_space.owner_id;
    v_as := 'owner';
    v_title := v_res.driver_name || ' · ' || v_res.vehicle_plate;
  else
    v_to := v_res.driver_id;
    v_as := 'driver';
    v_title := v_space.name;
  end if;

  v_body := case when char_length(new.body) > 180
    then left(new.body, 177) || '...'
    else new.body end;

  select jsonb_agg(jsonb_build_object(
    'to', t.token,
    'title', v_title,
    'body', v_body,
    'sound', 'default',
    'priority', 'high',
    'channelId', 'chat',
    'data', jsonb_build_object(
      'type', 'chat',
      'reservationId', new.reservation_id,
      'as', v_as
    )
  ))
  into v_payload
  from public.push_tokens t
  where t.user_id = v_to;

  if v_payload is null then
    return new; -- el destinatario no tiene dispositivos registrados
  end if;

  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    body := v_payload,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Accept', 'application/json'
    )
  );
  return new;
exception when others then
  -- Un fallo del push nunca debe impedir que el mensaje se guarde.
  raise warning 'notify_message_push: %', sqlerrm;
  return new;
end;
$$;

revoke execute on function public.notify_message_push() from public, anon, authenticated;

drop trigger if exists messages_push on public.messages;
create trigger messages_push
  after insert on public.messages
  for each row execute function public.notify_message_push();
