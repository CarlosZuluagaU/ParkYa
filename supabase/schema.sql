-- ParkYa: esquema de base de datos para Supabase.
-- Ejecutar una sola vez en el SQL Editor del proyecto (Dashboard > SQL Editor).

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('driver', 'owner')),
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  business_name text,
  created_at timestamptz not null default now()
);

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  description text,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  type text not null check (type in ('covered', 'uncovered', 'street', 'garage')),
  status text not null default 'available'
    check (status in ('available', 'occupied', 'reserved', 'disabled')),
  price_per_hour integer not null check (price_per_hour >= 0),
  price_per_day integer,
  total_slots integer not null default 10 check (total_slots >= 0),
  available_slots integer not null default 10 check (available_slots >= 0),
  amenities jsonb not null default '{}'::jsonb,
  photos text[] not null default '{}',
  rating numeric(2, 1),
  reviews_count integer,
  schedule jsonb not null default '{"open":"07:00","close":"21:00","is24h":false}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  plate text not null,
  type text not null check (type in ('car', 'motorcycle', 'suv', 'van')),
  brand text,
  model text,
  color text,
  is_default boolean not null default false
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces (id) on delete cascade,
  driver_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  -- Copias del momento de la reserva: el negocio las ve sin acceso a
  -- `profiles` / `vehicles` del conductor.
  driver_name text not null,
  vehicle_plate text not null,
  status text not null default 'confirmed'
    check (status in ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired')),
  start_time timestamptz not null,
  end_time timestamptz,
  check_in_time timestamptz,
  check_out_time timestamptz,
  duration_minutes integer,
  price_per_hour_snapshot integer not null,
  subtotal integer not null,
  fees integer not null,
  total integer not null,
  payment_method text not null check (payment_method in ('card', 'cash', 'wallet')),
  created_at timestamptz not null default now()
);

create table public.favorites (
  driver_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  space_id uuid not null references public.spaces (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (driver_id, space_id)
);

create index spaces_owner_idx on public.spaces (owner_id);
create index vehicles_owner_idx on public.vehicles (owner_id);
create index reservations_driver_idx on public.reservations (driver_id);
create index reservations_space_idx on public.reservations (space_id);

-- ---------------------------------------------------------------------------
-- Perfil automatico al registrarse (datos vienen en `options.data` del signUp)
-- ---------------------------------------------------------------------------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role, full_name, email, business_name)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'owner' then 'owner' else 'driver' end,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(new.raw_user_meta_data ->> 'business_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger spaces_touch_updated_at
  before update on public.spaces
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Seguridad por fila (RLS)
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.vehicles enable row level security;
alter table public.reservations enable row level security;
alter table public.favorites enable row level security;

create policy "perfil propio: leer" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
-- El rol no se puede cambiar desde el cliente (ver grant de columnas abajo).
create policy "perfil propio: editar" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

revoke update on public.profiles from authenticated;
grant update (full_name, phone, avatar_url, business_name) on public.profiles to authenticated;

create policy "espacios: leer todos" on public.spaces
  for select to authenticated using (true);
create policy "espacios: crear propios" on public.spaces
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "espacios: editar propios" on public.spaces
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "espacios: borrar propios" on public.spaces
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "vehiculos: propios" on public.vehicles
  for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "favoritos: propios" on public.favorites
  for all to authenticated
  using (driver_id = (select auth.uid())) with check (driver_id = (select auth.uid()));

-- Reservas: solo lectura directa. Todo cambio pasa por las funciones de abajo,
-- que validan quien puede hacer que (el conductor no puede auto-registrarse
-- la entrada ni cambiarse el total).
create policy "reservas: leer conductor o negocio" on public.reservations
  for select to authenticated
  using (
    driver_id = (select auth.uid())
    or exists (
      select 1 from public.spaces s
      where s.id = space_id and s.owner_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- Operaciones de reserva
-- ---------------------------------------------------------------------------

create function public.create_reservation(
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
    start_time, end_time, price_per_hour_snapshot, subtotal, fees, total, payment_method
  ) values (
    p_space_id, v_uid, p_vehicle_id, v_name, v_plate, 'confirmed',
    p_start_time, p_end_time, v_space.price_per_hour, v_subtotal, v_fees,
    v_subtotal + v_fees, p_payment_method
  )
  returning * into v_row;

  update public.spaces set available_slots = available_slots - 1 where id = p_space_id;

  return v_row;
end;
$$;

-- Devuelve la reserva bloqueada si quien llama es el dueno del espacio.
create function public.reservation_for_owner(p_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations;
begin
  select r.* into v_row
  from public.reservations r
  join public.spaces s on s.id = r.space_id
  where r.id = p_id and s.owner_id = auth.uid()
  for update of r;

  if v_row.id is null then
    raise exception 'La reserva no existe o es de otro parqueadero.';
  end if;
  return v_row;
end;
$$;

create function public.confirm_reservation(p_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations := public.reservation_for_owner(p_id);
begin
  if v_row.status <> 'pending' then
    raise exception 'La reserva no esta pendiente.';
  end if;
  update public.reservations set status = 'confirmed' where id = p_id returning * into v_row;
  return v_row;
end;
$$;

create function public.check_in_reservation(p_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations := public.reservation_for_owner(p_id);
begin
  if v_row.status <> 'confirmed' then
    raise exception 'La reserva no esta confirmada.';
  end if;
  update public.reservations
    set status = 'active', check_in_time = now()
    where id = p_id
    returning * into v_row;
  return v_row;
end;
$$;

create function public.check_out_reservation(p_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations := public.reservation_for_owner(p_id);
  v_minutes integer;
  v_subtotal integer;
  v_fees integer;
begin
  if v_row.status <> 'active' then
    raise exception 'La reserva no tiene una sesion activa.';
  end if;

  v_minutes := greatest(1, round(extract(epoch from (now() - v_row.check_in_time)) / 60.0));
  v_subtotal := round(v_row.price_per_hour_snapshot / 60.0 * v_minutes);
  v_fees := round(v_subtotal * 0.09);

  update public.reservations
    set status = 'completed',
        check_out_time = now(),
        duration_minutes = v_minutes,
        subtotal = v_subtotal,
        fees = v_fees,
        total = v_subtotal + v_fees
    where id = p_id
    returning * into v_row;

  update public.spaces
    set available_slots = least(total_slots, available_slots + 1)
    where id = v_row.space_id;

  return v_row;
end;
$$;

-- El conductor cancela antes de entrar; el negocio rechaza o cancela lo mismo.
create function public.cancel_reservation(p_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations;
begin
  select r.* into v_row
  from public.reservations r
  join public.spaces s on s.id = r.space_id
  where r.id = p_id and (r.driver_id = auth.uid() or s.owner_id = auth.uid())
  for update of r;

  if v_row.id is null then
    raise exception 'La reserva no existe.';
  end if;
  if v_row.status not in ('pending', 'confirmed') then
    raise exception 'Esta reserva ya no se puede cancelar.';
  end if;

  update public.reservations set status = 'cancelled' where id = p_id returning * into v_row;

  update public.spaces
    set available_slots = least(total_slots, available_slots + 1)
    where id = v_row.space_id;

  return v_row;
end;
$$;

create function public.extend_reservation(p_id uuid, p_hours integer)
returns public.reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations;
begin
  if p_hours is null or p_hours < 1 or p_hours > 24 then
    raise exception 'Horas no validas.';
  end if;

  update public.reservations
    set end_time = coalesce(end_time, now()) + make_interval(hours => p_hours)
    where id = p_id and driver_id = auth.uid() and status = 'active'
    returning * into v_row;

  if v_row.id is null then
    raise exception 'No hay una sesion activa para extender.';
  end if;
  return v_row;
end;
$$;

revoke execute on function public.reservation_for_owner(uuid) from public, anon, authenticated;
revoke execute on function public.create_reservation(uuid, uuid, timestamptz, timestamptz, text) from public, anon;
revoke execute on function public.confirm_reservation(uuid) from public, anon;
revoke execute on function public.check_in_reservation(uuid) from public, anon;
revoke execute on function public.check_out_reservation(uuid) from public, anon;
revoke execute on function public.cancel_reservation(uuid) from public, anon;
revoke execute on function public.extend_reservation(uuid, integer) from public, anon;
grant execute on function public.create_reservation(uuid, uuid, timestamptz, timestamptz, text) to authenticated;
grant execute on function public.confirm_reservation(uuid) to authenticated;
grant execute on function public.check_in_reservation(uuid) to authenticated;
grant execute on function public.check_out_reservation(uuid) to authenticated;
grant execute on function public.cancel_reservation(uuid) to authenticated;
grant execute on function public.extend_reservation(uuid, integer) to authenticated;

-- ---------------------------------------------------------------------------
-- Tiempo real: el conductor ve la entrada/salida apenas el negocio escanea
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.reservations;
alter publication supabase_realtime add table public.spaces;
