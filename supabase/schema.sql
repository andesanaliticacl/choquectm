-- QuedéEnPana: pega TODO este archivo en Supabase > SQL Editor y presiona Run (una sola vez).
-- Seguridad: la web solo puede INSERTAR. Nadie puede leer, cambiar ni borrar con la clave pública.
-- Tú ves los datos en Supabase > Table Editor (y puedes exportarlos a CSV).

create table public.pilotos (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  contacto text not null check (char_length(contacto) between 5 and 120),
  comuna text check (char_length(comuna) <= 80),
  alias text check (char_length(alias) <= 30),
  marca text check (char_length(marca) <= 40),
  modelo text check (char_length(modelo) <= 40),
  anio int check (anio between 1900 and 2100),
  carroceria text check (char_length(carroceria) <= 20),
  categoria text check (char_length(categoria) <= 30),
  acepta_promos boolean not null default false,
  consentimiento text not null check (char_length(consentimiento) <= 300)
);

create table public.solicitudes (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  servicio text not null check (servicio in ('grua','traslado','lavado')),
  nombre text not null check (char_length(nombre) between 1 and 80),
  telefono text not null check (char_length(telefono) between 8 and 30),
  comuna text check (char_length(comuna) <= 80),
  direccion text not null check (char_length(direccion) between 1 and 200),
  destino text check (char_length(destino) <= 200),
  detalle text check (char_length(detalle) <= 500),
  auto text check (char_length(auto) <= 120),
  acepta_promos boolean not null default false
);

alter table public.pilotos enable row level security;
alter table public.solicitudes enable row level security;

revoke all on public.pilotos, public.solicitudes from anon, authenticated;
grant insert on public.pilotos, public.solicitudes to anon;

create policy "web inserta pilotos" on public.pilotos for insert to anon with check (true);
create policy "web inserta solicitudes" on public.solicitudes for insert to anon with check (true);
