-- Keep-alive: registro de actividad.
-- Supabase considera inactivo un proyecto gratis que no recibe unas pocas consultas por día.
-- Un select 1 (ping) parece no alcanzar, así que el workflow escribe: actualiza esta fila.

-- Una sola fila: id es siempre true.
create table public.actividad (
  id boolean primary key default true check (id),
  ultima timestamptz not null default now(),
  veces bigint not null default 0
);

-- RLS activado y sin policies: nadie lee ni escribe la tabla directamente por la API.
alter table public.actividad enable row level security;
revoke all on table public.actividad from anon, authenticated;

-- Lo único que anon puede hacer: llamar a esta función, sin parámetros y sin datos del catálogo.
create or replace function public.registrar_actividad()
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  insert into public.actividad (id, ultima, veces) values (true, now(), 1)
  on conflict (id) do update set ultima = now(), veces = public.actividad.veces + 1
  returning ultima
$$;

revoke execute on function public.registrar_actividad() from public;
grant execute on function public.registrar_actividad() to anon, authenticated;

-- public.ping() queda sin uso, pero no se borra todavía: el workflow viejo la llama
-- hasta que se hace el push con el nuevo.
