-- ParkYa: disponibilidad en tiempo real y expiracion de reservas.
-- Ejecutar en el SQL Editor DESPUES de `schema.sql`. Se puede volver a
-- ejecutar sin problema.

-- ---------------------------------------------------------------------------
-- Limite de llegada: pasado `expires_at` sin entrada, la reserva se vence
-- ---------------------------------------------------------------------------

alter table public.reservations add column if not exists expires_at timestamptz;

-- Las reservas abiertas creadas antes de este cambio reciben el plazo desde ya.
update public.reservations
  set expires_at = now() + interval '15 minutes'
  where expires_at is null and status in ('pending', 'confirmed');

create index if not exists reservations_expiry_idx
  on public.reservations (expires_at)
  where status in ('pending', 'confirmed');

-- ---------------------------------------------------------------------------
-- El estado del espacio sigue a los cupos (salvo que el dueno lo inhabilite)
-- ---------------------------------------------------------------------------

create or replace function public.sync_space_status()
returns trigger
language plpgsql
as $$
begin
  new.available_slots := greatest(0, least(new.total_slots, new.available_slots));
  if new.status <> 'disabled' then
    new.status := case when new.available_slots = 0 then 'occupied' else 'available' end;
  end if;
  return new;
end;
$$;

drop trigger if exists spaces_sync_status on public.spaces;
create trigger spaces_sync_status
  before insert or update on public.spaces
  for each row execute function public.sync_space_status();

-- Alinea los espacios que ya existen.
update public.spaces set available_slots = available_slots;

-- ---------------------------------------------------------------------------
-- Vencer reservas a las que nadie llego y devolver sus cupos
-- ---------------------------------------------------------------------------

create or replace function public.expire_stale_reservations()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  with expired as (
    update public.reservations
      set status = 'expired'
      where status in ('pending', 'confirmed')
        and expires_at is not null
        and expires_at < now()
      returning space_id
  ),
  freed as (
    select space_id, count(*)::integer as n from expired group by space_id
  ),
  released as (
    update public.spaces s
      set available_slots = s.available_slots + f.n
      from freed f
      where s.id = f.space_id
      returning f.n
  )
  select coalesce(sum(n), 0) into v_count from released;
  return v_count;
end;
$$;

revoke execute on function public.expire_stale_reservations() from public, anon, authenticated;

-- Reemplaza la version de `schema.sql`: fija el plazo de llegada y, antes de
-- contar cupos, libera los de reservas ya vencidas.
create or replace function public.create_reservation(
  p_space_id uuid,
  p_vehicle_id uuid,
  p_start_time timestamptz,
  p_end_time timestamptz,
  p_payment_method text
)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_space public.spaces;
  v_plate text;
  v_name text;
  v_hours numeric;
  v_subtotal integer;
  v_fees integer;
  v_row public.reservations;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesion.';
  end if;

  select full_name into v_name from public.profiles where id = v_uid and role = 'driver';
  if v_name is null then
    raise exception 'Solo los conductores pueden reservar.';
  end if;

  select plate into v_plate from public.vehicles where id = p_vehicle_id and owner_id = v_uid;
  if v_plate is null then
    raise exception 'Vehiculo no valido.';
  end if;

  perform public.expire_stale_reservations();

  if exists (
    select 1 from public.reservations
    where driver_id = v_uid and status in ('pending', 'confirmed', 'active')
  ) then
    raise exception 'Ya tienes una reserva en curso.';
  end if;

  -- Bloquea el espacio para que dos reservas no tomen el mismo cupo.
  select * into v_space from public.spaces where id = p_space_id for update;
  if v_space.id is null then
    raise exception 'El espacio no existe.';
  end if;
  if v_space.status = 'disabled' or v_space.available_slots <= 0 then
    raise exception 'No hay cupos disponibles en este espacio.';
  end if;

  v_hours := greatest(1, extract(epoch from (coalesce(p_end_time, p_start_time) - p_start_time)) / 3600.0);
  v_subtotal := round(v_space.price_per_hour * v_hours);
  v_fees := round(v_subtotal * 0.09);

  insert into public.reservations (
    space_id, driver_id, vehicle_id, driver_name, vehicle_plate, status,
    start_time, end_time, expires_at, price_per_hour_snapshot, subtotal, fees, total,
    payment_method
  ) values (
    p_space_id, v_uid, p_vehicle_id, v_name, v_plate, 'confirmed',
    p_start_time, p_end_time, greatest(p_start_time, now()) + interval '15 minutes',
    v_space.price_per_hour, v_subtotal, v_fees, v_subtotal + v_fees, p_payment_method
  )
  returning * into v_row;

  update public.spaces set available_slots = available_slots - 1 where id = p_space_id;

  return v_row;
end;
$$;

-- ---------------------------------------------------------------------------
-- Revision automatica cada minuto
-- ---------------------------------------------------------------------------

create extension if not exists pg_cron;

select cron.schedule(
  'parkya-expire-reservations',
  '* * * * *',
  $$select public.expire_stale_reservations()$$
);
