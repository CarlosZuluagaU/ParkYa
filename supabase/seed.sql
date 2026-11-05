-- ParkYa: parqueaderos de demostracion (Medellin).
-- Ejecutar DESPUES de registrar en la app la primera cuenta de negocio:
-- los 6 espacios quedan a nombre de esa cuenta.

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
  (v_owner, 'El Poblado - Parque Lleras',
   'Parqueadero cubierto a media cuadra del Parque Lleras. Ideal para salidas nocturnas.',
   'Cra. 38 #8-42, El Poblado, Medellin', 6.209, -75.5686, 'covered', 'available',
   4500, 32000, 40, 12,
   '{"covered":true,"security247":true,"cctv":true,"evCharger":false,"carWash":false,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-1/800/500'], 4.6, 214,
   '{"open":"06:00","close":"02:00","is24h":false}'),
  (v_owner, 'Santa Fe Mall - Nivel 3',
   'Celdas amplias dentro del centro comercial, acceso directo por ascensor.',
   'Cl. 43A #7 Sur-170, Medellin', 6.1985, -75.5735, 'garage', 'available',
   3800, 26000, 120, 54,
   '{"covered":true,"security247":true,"cctv":true,"evCharger":true,"carWash":false,"disabledAccess":true}',
   array['https://picsum.photos/seed/parkya-space-2/800/500'], 4.4, 389,
   '{"open":"00:00","close":"00:00","is24h":true}'),
  (v_owner, 'Ciudad del Rio - Museo MAMM',
   'Lote descubierto frente al museo, tarifa economica por hora.',
   'Cra. 44 #19A-100, Medellin', 6.2231, -75.5747, 'uncovered', 'available',
   3000, null, 25, 3,
   '{"covered":false,"security247":false,"cctv":true,"evCharger":false,"carWash":false,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-3/800/500'], 4.1, 96,
   '{"open":"07:00","close":"20:00","is24h":false}'),
  (v_owner, 'Estacion Poblado - Metro',
   'Celda en via regulada junto a la estacion del metro.',
   'Cra. 46 #10-20, Medellin', 6.2126, -75.5779, 'street', 'available',
   2500, null, 8, 2,
   '{"covered":false,"security247":false,"cctv":false,"evCharger":false,"carWash":false,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-4/800/500'], 3.8, 41,
   '{"open":"06:00","close":"19:00","is24h":false}'),
  (v_owner, 'Laureles - Primer Parque',
   'Garaje residencial con vigilancia, cupo para 6 vehiculos.',
   'Cl. 35 #75-12, Laureles, Medellin', 6.2447, -75.5966, 'garage', 'occupied',
   3500, 24000, 6, 0,
   '{"covered":true,"security247":true,"cctv":false,"evCharger":false,"carWash":true,"disabledAccess":false}',
   array['https://picsum.photos/seed/parkya-space-5/800/500'], 4.7, 63,
   '{"open":"05:00","close":"23:00","is24h":false}'),
  (v_owner, 'Provenza - Cll 9',
   'Parqueadero cubierto con cargador electrico y lavado express.',
   'Cl. 9 #37-15, Provenza, Medellin', 6.2077, -75.5673, 'covered', 'disabled',
   5000, 36000, 18, 0,
   '{"covered":true,"security247":false,"cctv":true,"evCharger":true,"carWash":true,"disabledAccess":true}',
   array['https://picsum.photos/seed/parkya-space-6/800/500'], 4.5, 128,
   '{"open":"07:00","close":"21:00","is24h":false}');
end;
$$;
