-- Música Retro · formato cassette
-- Un formato más en el enum: discos y deseados ya lo usan, y las funciones (agregar_disco, importar_discos,
-- fusionar_bandas…) reciben public.formato_disco, así que lo aceptan sin cambios.
-- `add value` no se puede usar en la misma transacción en que se agrega: esta migración no inserta nada.
alter type public.formato_disco add value if not exists 'cassette';

-- Las etiquetas del cassette: Cinta enredada y Sin carátula (Caja rota y Sin caja ya existían).
-- Qué etiqueta corresponde a cada formato lo sigue controlando la app (src/lib/formatos.js).
alter table public.discos drop constraint discos_estado_valores;
alter table public.discos
  add constraint discos_estado_valores check (
    estado <@ array['rayado', 'muy_rayado', 'caja_rota', 'sin_caja', 'tapa_rota', 'necesita_funda', 'cinta_enredada', 'sin_caratula']::text[]
  );
