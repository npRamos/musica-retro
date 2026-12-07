-- Música Retro · color del lomo de cada disco (vista estante)
-- El color dominante de la tapa, como #rrggbb en minúsculas. Lo calcula la app al guardar la tapa,
-- y completa en segundo plano los discos que ya tenían tapa. Sin tapa, null: el lomo usa un tono propio.

alter table public.discos
  add column color text check (color ~ '^#[0-9a-f]{6}$');
