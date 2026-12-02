-- ParkYa: parqueaderos de demostracion (Rionegro, Antioquia).
-- Ejecutar DESPUES de registrar en la app la primera cuenta de negocio:
-- los 6 espacios quedan a nombre de esa cuenta.
-- (El modo demo sin Supabase tiene 16 parqueaderos extra en spaces.mock.ts.)

do $$
declare
  v_owner uuid;
begin
  select id into v_owner from public.profiles where role = 'owner' order by created_at limit 1;
  if v_owner is null then
    raise exception 'Primero registra una cuenta de negocio en la app.';
  end if;

  insert into public.spaces (
    owner_id, name, description, address, latitude, longitude, type, status,
    price_per_hour, price_per_day, total_slots, available_slots, amenities, photos,
    rating, reviews_count, schedule
  ) values
  (v_owner, 'Rionegro - Parque Principal',
   'Parqueadero cubierto a media cuadra del parque principal y la Catedral San Nicolas.',
   'Cl. 49 #50-25, Centro, Rionegro', 6.1553, -75.3746, 'covered', 'available',
   4500, 32000, 40, 12,
   '{"covered":true,"security247":true,"cctv":true,"evCharger":false,"carWash":false,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-1/800/500'], 4.6, 214,
   '{"open":"06:00","close":"02:00","is24h":false}'),
  (v_owner, 'San Nicolas CC - Sotano 1',
   'Celdas amplias dentro del centro comercial, acceso directo por ascensor.',
   'Cl. 43 #54-139, Rionegro', 6.1492, -75.3768, 'garage', 'available',
   3800, 26000, 120, 54,
   '{"covered":true,"security247":true,"cctv":true,"evCharger":true,"carWash":false,"disabledAccess":true}',
   array['https://picsum.photos/seed/parkya-space-2/800/500'], 4.4, 389,
   '{"open":"00:00","close":"00:00","is24h":true}'),
  (v_owner, 'Terminal de Transporte Rionegro',
   'Lote descubierto junto a la terminal, tarifa economica por hora.',
   'Cra. 52 #47-30, Rionegro', 6.1517, -75.3762, 'uncovered', 'available',
   3000, null, 25, 3,
   '{"covered":false,"security247":false,"cctv":true,"evCharger":false,"carWash":false,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-3/800/500'], 4.1, 96,
   '{"open":"07:00","close":"20:00","is24h":false}'),
  (v_owner, 'Calle 50 - Zona Centro',
   'Celda en via regulada a dos cuadras del parque principal.',
   'Cl. 50 #48-20, Rionegro', 6.156, -75.3728, 'street', 'available',
   2500, null, 8, 2,
   '{"covered":false,"security247":false,"cctv":false,"evCharger":false,"carWash":false,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-4/800/500'], 3.8, 41,
   '{"open":"06:00","close":"19:00","is24h":false}'),
  (v_owner, 'El Porvenir - Cra 45',
   'Garaje residencial con vigilancia, cupo para 6 vehiculos.',
   'Cl. 41 #45-12, El Porvenir, Rionegro', 6.145, -75.37, 'garage', 'occupied',
   3500, 24000, 6, 0,
   '{"covered":true,"security247":true,"cctv":false,"evCharger":false,"carWash":true,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-5/800/500'], 4.7, 63,
   '{"open":"05:00","close":"23:00","is24h":false}'),
  (v_owner, 'Hospital San Juan de Dios',
   'Parqueadero cubierto con cargador electrico y lavado express.',
   'Cra. 48 #56-40, Rionegro', 6.1595, -75.3735, 'covered', 'disabled',
   5000, 36000, 18, 0,
   '{"covered":true,"security247":false,"cctv":true,"evCharger":true,"carWash":true,"disabledAccess":true}',
   array['https://picsum.photos/seed/parkya-space-6/800/500'], 4.5, 128,
   '{"open":"07:00","close":"21:00","is24h":false}');
end;
$$;
