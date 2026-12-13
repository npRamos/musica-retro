-- Música Retro · datos de la banda desde MusicBrainz (tipo, origen, años e integrantes)
-- mb_datos: lo último que trajo MusicBrainz, ya simplificado por la app (src/lib/musicbrainz.js); se reemplaza entero.
-- mb_datos_en: cuándo se trajo, también si no trajo nada, para no volver a pedirlo.
-- correcciones: solo los campos corregidos en la app ({ tipo?, pais?, zona?, inicio?, fin?, integrantes? }); ganan
-- sobre mb_datos. Un campo corregido a vacío es null, que no es lo mismo que no estar corregido.
alter table public.bandas
  add column mb_datos jsonb,
  add column mb_datos_en timestamptz,
  add column correcciones jsonb not null default '{}'::jsonb;

-- ─── Cambiar el enlace descarta lo traído ────────────────────────────────
-- Si cambia el artista, los datos traídos son de otro: se limpian para volver a pedirlos. Las correcciones quedan.
-- Si el mismo update trae datos nuevos (por ejemplo, al unir bandas), se respetan.
create or replace function public.tg_bandas_limpiar_datos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.mbid is distinct from old.mbid and new.mb_datos is not distinct from old.mb_datos then
    new.mb_datos := null;
    new.mb_datos_en := null;
  end if;
  return new;
end
$$;

create trigger bandas_limpiar_datos_al_reenlazar
  before update of mbid on public.bandas
  for each row execute function public.tg_bandas_limpiar_datos();

-- ─── Unir bandas: también los datos de la banda ─────────────────────────
-- Copia de la versión de 20261106000000_estado_y_deseados.sql, con los datos de MusicBrainz y las correcciones.
create or replace function public.fusionar_bandas(p_origen uuid, p_destino uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_origen public.bandas;
  v_destino public.bandas;
  v_disco public.discos;
  v_choque public.discos;
  v_etiquetas text[];
  v_huerfanas text[] := '{}';
begin
  if p_origen = p_destino then
    raise exception 'No se puede unir una banda consigo misma';
  end if;

  select * into v_origen from public.bandas where id = p_origen;
  if not found then raise exception 'La banda de origen no existe'; end if;
  select * into v_destino from public.bandas where id = p_destino;
  if not found then raise exception 'La banda de destino no existe'; end if;

  -- Deseados: los que ya están en el destino no se repiten; el resto pasa al destino.
  delete from public.deseados o
  using public.deseados d
  where o.banda_id = p_origen
    and d.banda_id = p_destino
    and d.titulo_norm = o.titulo_norm
    and d.formato is not distinct from o.formato;
  update public.deseados set banda_id = p_destino where banda_id = p_origen;

  for v_disco in select * from public.discos where banda_id = p_origen loop
    select * into v_choque
    from public.discos
    where banda_id = p_destino and titulo_norm = v_disco.titulo_norm and formato = v_disco.formato;

    if found then
      -- Estado: las etiquetas de los dos, con "muy rayado" en lugar de "rayado".
      v_etiquetas := v_choque.estado || v_disco.estado;
      if 'muy_rayado' = any(v_etiquetas) then
        v_etiquetas := array_remove(v_etiquetas, 'rayado');
      end if;

      update public.discos
      set copias = copias + v_disco.copias,
          tapa_path = coalesce(tapa_path, v_disco.tapa_path),
          contratapa_path = coalesce(contratapa_path, v_disco.contratapa_path),
          spotify_url = coalesce(spotify_url, v_disco.spotify_url),
          anio = coalesce(anio, v_disco.anio),
          temas = coalesce(temas, v_disco.temas),
          mb_release_group = coalesce(mb_release_group, v_disco.mb_release_group),
          mb_release = coalesce(mb_release, v_disco.mb_release),
          mb_estado = case when mb_release is null and v_disco.mb_release is not null then v_disco.mb_estado else mb_estado end,
          estado = (select coalesce(array_agg(distinct e), '{}') from unnest(v_etiquetas) as e),
          observacion = case
            when observacion is not null and v_disco.observacion is not null and observacion <> v_disco.observacion
              then observacion || ' · ' || v_disco.observacion
            else coalesce(observacion, v_disco.observacion)
          end
      where id = v_choque.id;

      if v_choque.tapa_path is not null and v_disco.tapa_path is not null then
        v_huerfanas := v_huerfanas || v_disco.tapa_path;
      end if;
      if v_choque.contratapa_path is not null and v_disco.contratapa_path is not null then
        v_huerfanas := v_huerfanas || v_disco.contratapa_path;
      end if;

      delete from public.discos where id = v_disco.id;
    else
      update public.discos set banda_id = p_destino where id = v_disco.id;
    end if;
  end loop;

  -- Si el disco ya estaba en el destino, nadie lo tocó y el trigger no se disparó: se resuelve acá.
  delete from public.deseados d
  using public.discos x
  where d.banda_id = p_destino
    and x.banda_id = p_destino
    and x.titulo_norm = d.titulo_norm
    and (d.formato is null or d.formato = x.formato);

  if v_destino.imagen_path is null then
    update public.bandas set imagen_path = v_origen.imagen_path where id = p_destino;
  elsif v_origen.imagen_path is not null then
    v_huerfanas := v_huerfanas || v_origen.imagen_path;
  end if;

  update public.bandas set mbid = coalesce(mbid, v_origen.mbid) where id = p_destino;

  -- Logo: el destino conserva el suyo o hereda el del origen; el que sobra queda huérfano.
  if v_destino.logo_path is null then
    update public.bandas
    set logo_path = v_origen.logo_path,
        logo_invertir = v_origen.logo_invertir,
        logo_buscado_en = coalesce(logo_buscado_en, v_origen.logo_buscado_en)
    where id = p_destino;
  elsif v_origen.logo_path is not null then
    v_huerfanas := v_huerfanas || v_origen.logo_path;
  end if;

  -- Datos de MusicBrainz: el destino conserva los suyos; si no tiene, toma los del origen, siempre que sean del mismo
  -- artista con el que queda enlazado. Correcciones: las de los dos, y si chocan gana el destino.
  update public.bandas
  set mb_datos = v_origen.mb_datos,
      mb_datos_en = v_origen.mb_datos_en
  where id = p_destino
    and mb_datos is null
    and v_origen.mb_datos is not null
    and mbid is not distinct from v_origen.mbid;
  update public.bandas set correcciones = v_origen.correcciones || correcciones where id = p_destino;

  -- Géneros: el destino conserva los suyos si ya están revisados; si no, toma los revisados del origen.
  if v_destino.generos_estado = 'pendiente' and v_origen.generos_estado = 'listo' then
    update public.bandas
    set generos = v_origen.generos,
        generos_estado = v_origen.generos_estado
    where id = p_destino;
  end if;

  delete from public.bandas where id = p_origen;

  return jsonb_build_object('estado', 'ok', 'banda_id', p_destino, 'huerfanas', to_jsonb(v_huerfanas));
end
$$;
