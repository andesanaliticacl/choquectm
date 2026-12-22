-- Generado con `npm run seed:sql`. Pégalo completo en el SQL Editor de un proyecto nuevo de Supabase.
begin;

-- ChoqueCTM · esquema para Supabase (Postgres). Los permisos se prueban en tests/database.test.ts.
-- Montos en CLP enteros. RLS: cada persona ve solo lo suyo; tiendas y productos son de lectura pública.

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '', comuna text not null default '', phone text not null default '', email text not null default '',
  created_at timestamptz not null default now(),
  check (greatest(length(name), length(comuna), length(phone), length(email)) <= 200)
);

create table stores (
  id text primary key, name text not null,
  kind text not null check (kind in ('partner', 'taller', 'tienda')),
  is_partner boolean not null default false,
  address text, phone text, whatsapp text check (whatsapp ~ '^\d{8,15}$'), hours text,
  shipping_cost integer check (shipping_cost >= 0)
);

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  plate text not null check (plate ~ '^([A-Z]{2}\d{4}|[BCDFGHJKLPRSTVWXYZ]{4}\d{2})$'),
  make text not null, model text not null, year smallint not null check (year between 1950 and 2100),
  version text, phase text, engine text, vin text check (vin ~ '^[A-HJ-NPR-Z0-9]{17}$'),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'), nickname text,
  mileage_km integer check (mileage_km >= 0), workshop text not null,
  created_at timestamptz not null default now(),
  unique (user_id, plate),
  check (greatest(length(make), length(model), length(version), length(phase), length(engine), length(nickname), length(workshop)) <= 100)
);

create table products (
  id text primary key, name text not null, zone text not null, category text not null,
  size text not null check (size in ('pequena', 'mediana', 'voluminosa', 'necesita-auto')),
  side text check (side in ('izquierdo', 'derecho')),
  keywords text[] not null default '{}', default_note text, optional boolean not null default false
);

create table offers (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references products, store_id text not null references stores,
  -- null = oferta pública. Con valor = cotización manual, visible solo para quien la cargó.
  user_id uuid references profiles on delete cascade,
  price integer not null check (price > 0), price_includes_vat boolean not null,
  code text, kind text check (kind in ('original', 'alternativo')),
  validity_days smallint check (validity_days > 0), valid_until date, stock integer check (stock >= 0),
  is_demo boolean not null default false, check (length(code) <= 100), created_at timestamptz not null default now()
);
create index offers_product_idx on offers (product_id);
create index offers_user_idx on offers (user_id);

-- `fitment` sigue el tipo Fitment de types/index.ts. Se asocia a una oferta o, si no hay ofertas, a la pieza.
create table product_compatibility (
  id uuid primary key default gen_random_uuid(),
  offer_id text unique references offers on delete cascade,
  product_id text unique references products on delete cascade,
  fitment jsonb not null check (length(fitment::text) <= 2000),
  check (num_nonnulls(offer_id, product_id) = 1)
);

-- La lista de piezas de cada auto.
create table quote_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  vehicle_id uuid not null unique references vehicles on delete cascade,
  updated_at timestamptz not null default now()
);
create table quote_items (
  request_id uuid not null references quote_requests on delete cascade,
  product_id text not null references products,
  position smallint not null, quantity smallint not null check (quantity between 1 and 20),
  note text not null default '' check (length(note) <= 300), required boolean not null default true,
  primary key (request_id, product_id)
);

-- Para cuando las tiendas respondan dentro de la plataforma. La app todavía no la usa.
create table store_responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references quote_requests on delete cascade, store_id text not null references stores,
  status text not null default 'pending' check (status in ('pending', 'answered', 'declined')),
  message text, responded_at timestamptz, unique (request_id, store_id)
);

create table orders (
  id uuid primary key, user_id uuid not null default auth.uid() references profiles on delete cascade,
  vehicle_id uuid references vehicles on delete set null, created_at date not null default current_date,
  total integer not null check (total >= 0), savings integer not null check (savings >= 0),
  delivery text not null check (delivery in ('retiro', 'casa', 'taller'))
);
create table order_items (
  order_id uuid not null references orders on delete cascade, product_id text not null references products,
  product_name text not null, store_id text not null references stores,
  quantity smallint not null check (quantity > 0), unit_price integer not null check (unit_price >= 0), code text,
  primary key (order_id, product_id)
);

create table reminders (
  id text primary key, vehicle_id uuid not null references vehicles on delete cascade,
  kind text not null check (kind in ('permiso', 'soap', 'revision', 'mantencion', 'aceite', 'neumaticos', 'bateria')),
  enabled boolean not null default true, due_date date, every_km integer check (every_km > 0), last_km integer check (last_km >= 0),
  unique (vehicle_id, kind)
);

create table preferences (
  user_id uuid primary key default auth.uid() references profiles on delete cascade,
  workshop text not null default 'Garage Roberto Espinoza' check (length(workshop) <= 100), favorite_store_ids text[] not null default '{}',
  part_kind text not null default 'indiferente' check (part_kind in ('original', 'alternativo', 'indiferente')),
  max_budget integer check (max_budget > 0), delivery text not null default 'taller' check (delivery in ('retiro', 'casa', 'taller')),
  max_stores smallint default 2 check (max_stores in (1, 2)), sounds boolean not null default false
);

-- Crea perfil y preferencias al registrarse.
create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, coalesce(new.email, ''));
  insert into public.preferences (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

revoke execute on function handle_new_user() from public, anon, authenticated;

-- Borra a quien la llama; el resto de sus datos cae en cascada.
create function delete_my_data() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function delete_my_data() from public, anon;
grant execute on function delete_my_data() to authenticated;

-- ───────── Permisos ─────────
-- Explícitos, sin depender de los que traiga el proyecto. RLS filtra después las filas.
revoke all on all tables in schema public from anon, authenticated;
grant select on stores, products, offers, product_compatibility to anon, authenticated;
grant insert, delete on offers to authenticated;
grant insert on product_compatibility to authenticated;
grant select on store_responses to authenticated;
grant select, update on profiles to authenticated;
grant select, insert, update, delete on vehicles, quote_requests, quote_items, orders, order_items, reminders, preferences to authenticated;

-- ───────── RLS ─────────
alter table profiles enable row level security;
alter table stores enable row level security;
alter table vehicles enable row level security;
alter table products enable row level security;
alter table offers enable row level security;
alter table product_compatibility enable row level security;
alter table quote_requests enable row level security;
alter table quote_items enable row level security;
alter table store_responses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reminders enable row level security;
alter table preferences enable row level security;

-- Lectura pública. Sin políticas de escritura: se administran con la service_role, fuera de la app.
create policy "tiendas públicas" on stores for select using (true);
create policy "productos públicos" on products for select using (true);

-- Ofertas: todos leen las públicas; cada persona administra solo sus cotizaciones manuales.
create policy "leer ofertas" on offers for select using (user_id is null or user_id = (select auth.uid()));
create policy "crear ofertas propias" on offers for insert with check (user_id = (select auth.uid()));
create policy "borrar ofertas propias" on offers for delete using (user_id = (select auth.uid()));
-- La subconsulta hereda la RLS de offers: solo se ve la compatibilidad de ofertas visibles.
create policy "leer compatibilidad" on product_compatibility for select
  using (product_id is not null or exists (select 1 from offers o where o.id = offer_id));
create policy "crear compatibilidad propia" on product_compatibility for insert
  with check (exists (select 1 from offers o where o.id = offer_id and o.user_id = (select auth.uid())));

-- Datos personales: solo su dueño.
create policy "perfil propio" on profiles for all using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "preferencias propias" on preferences for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "autos propios" on vehicles for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "listas propias" on quote_requests for all using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from vehicles v where v.id = vehicle_id and v.user_id = (select auth.uid())));
create policy "pedidos propios" on orders for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Tablas hijas: heredan el dueño de su tabla madre.
create policy "piezas propias" on quote_items for all
  using (exists (select 1 from quote_requests q where q.id = request_id and q.user_id = (select auth.uid())))
  with check (exists (select 1 from quote_requests q where q.id = request_id and q.user_id = (select auth.uid())));
create policy "respuestas propias" on store_responses for select
  using (exists (select 1 from quote_requests q where q.id = request_id and q.user_id = (select auth.uid())));
create policy "detalle propio" on order_items for all
  using (exists (select 1 from orders o where o.id = order_id and o.user_id = (select auth.uid())))
  with check (exists (select 1 from orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "recordatorios propios" on reminders for all
  using (exists (select 1 from vehicles v where v.id = vehicle_id and v.user_id = (select auth.uid())))
  with check (exists (select 1 from vehicles v where v.id = vehicle_id and v.user_id = (select auth.uid())));

-- Generado desde mock/seed.ts con `npm run seed:sql`. No editar a mano.
-- Datos públicos. Autos, recordatorios y preferencias dependen de un usuario real.

insert into stores (id, name, kind, is_partner, address, phone, whatsapp, hours, shipping_cost) values
  ('coroca', 'Repuestos Coroca', 'partner', true, null, null, null, null, null),
  ('garage-re', 'Garage Roberto Espinoza', 'taller', true, null, null, null, null, null),
  ('comauto', 'Comauto', 'tienda', false, 'Av. 10 de Julio 370, Santiago Centro', '+56 2 2510 4040', null, null, null),
  ('bolomey', 'Bolomey', 'tienda', false, 'Eyzaguirre 539, Santiago Centro', '+56 2 2347 0600', '56223470640', null, null),
  ('adriazola', 'Adriazola', 'tienda', false, 'Av. 10 de Julio 391, Santiago Centro', '+56 2 2350 3350', null, null, null);

insert into products (id, name, zone, category, size, side, keywords, default_note, optional) values
  ('capo', 'Capó', 'Capó', 'carroceria', 'necesita-auto', null, array[]::text[], null, false),
  ('bisagra-izq', 'Bisagra capó izquierda', 'Capó', 'carroceria', 'pequena', 'izquierdo', array[]::text[], 'Revisar con el mecánico si realmente hay que cambiarlas.', false),
  ('bisagra-der', 'Bisagra capó derecha', 'Capó', 'carroceria', 'pequena', 'derecho', array[]::text[], 'Revisar con el mecánico si realmente hay que cambiarlas.', false),
  ('chapa', 'Chapa capó', 'Capó', 'carroceria', 'pequena', null, array['cerradura']::text[], null, false),
  ('mascara', 'Máscara', 'Frente', 'carroceria', 'voluminosa', null, array['parrilla', 'rejilla']::text[], null, false),
  ('frontal', 'Frontal completo', 'Frente', 'carroceria', 'voluminosa', null, array['marco', 'panel']::text[], null, false),
  ('parachoques-del', 'Parachoques delantero', 'Frente', 'carroceria', 'voluminosa', null, array['bumper', 'defensa']::text[], null, false),
  ('tapabarro-izq', 'Tapabarro izquierdo', 'Frente', 'carroceria', 'voluminosa', 'izquierdo', array['guardafango']::text[], null, false),
  ('optico-izq', 'Óptico izquierdo', 'Luces', 'luces', 'mediana', 'izquierdo', array['foco', 'faro', 'led']::text[], null, false),
  ('optico-der', 'Óptico derecho', 'Luces', 'luces', 'mediana', 'derecho', array['foco', 'faro', 'led']::text[], null, false),
  ('radiador', 'Radiador', 'Enfriamiento', 'enfriamiento', 'mediana', null, array[]::text[], null, false),
  ('condensador', 'Condensador', 'Enfriamiento', 'enfriamiento', 'mediana', null, array['aire acondicionado']::text[], null, false),
  ('electroventilador', 'Electroventilador', 'Enfriamiento', 'enfriamiento', 'mediana', null, array['ventilador']::text[], null, false),
  ('deposito', 'Depósito hidráulico', 'Dirección', 'direccion', 'mediana', null, array['estanque']::text[], null, false),
  ('optico-izq-f1', 'Óptico izquierdo (2014–2017)', 'Luces', 'luces', 'mediana', 'izquierdo', array['foco', 'faro']::text[], null, false),
  ('parachoques-tra', 'Parachoques trasero', 'Parte trasera', 'carroceria', 'voluminosa', null, array['bumper']::text[], null, false),
  ('portalon', 'Tapa de maleta', 'Parte trasera', 'carroceria', 'necesita-auto', null, array['portalón']::text[], null, false),
  ('foco-tra-izq', 'Foco trasero izquierdo', 'Luces', 'luces', 'mediana', 'izquierdo', array[]::text[], null, false),
  ('foco-tra-der', 'Foco trasero derecho', 'Luces', 'luces', 'mediana', 'derecho', array[]::text[], null, false),
  ('kit-mantencion', 'Kit de mantención', 'Mantención', 'filtros', 'pequena', null, array['aceite', 'filtros']::text[], null, false),
  ('filtro-aire', 'Filtro de aire', 'Mantención', 'filtros', 'pequena', null, array[]::text[], null, false),
  ('aceite-motor', 'Aceite de motor', 'Mantención', 'filtros', 'pequena', null, array[]::text[], null, false),
  ('pastillas', 'Pastillas de freno delanteras', 'Frenos', 'frenos', 'pequena', null, array[]::text[], 'Pide que midan el desgaste antes de cambiarlas.', true),
  ('amortiguadores', 'Amortiguadores delanteros', 'Suspensión', 'suspension', 'mediana', null, array[]::text[], null, false),
  ('correa', 'Kit de distribución', 'Motor', 'motor', 'pequena', null, array['correa']::text[], null, false);

insert into offers (id, product_id, store_id, price, price_includes_vat, code, kind, validity_days, is_demo) values
  ('comauto-capo', 'capo', 'comauto', 115490, true, '651002659R', null, null, false),
  ('comauto-bisagra-izq', 'bisagra-izq', 'comauto', 14480, true, '654013159R', null, null, false),
  ('comauto-bisagra-der', 'bisagra-der', 'comauto', 14480, true, '654009401R', null, null, false),
  ('comauto-chapa', 'chapa', 'comauto', 43300, true, '656011344R', null, null, false),
  ('comauto-mascara', 'mascara', 'comauto', 34870, true, '623105875R', null, null, false),
  ('comauto-frontal', 'frontal', 'comauto', 48230, true, '625044173R', null, null, false),
  ('comauto-optico-izq', 'optico-izq', 'comauto', 116600, true, '260609154R', null, null, false),
  ('comauto-optico-der', 'optico-der', 'comauto', 116600, true, '260100437R', null, null, false),
  ('comauto-condensador', 'condensador', 'comauto', 44840, true, '921006454R', null, null, false),
  ('comauto-radiador', 'radiador', 'comauto', 59000, true, '214107326R', null, null, false),
  ('bolomey-capo', 'capo', 'bolomey', 138980, true, 'R-12211A', null, 2, false),
  ('bolomey-tapabarro-izq', 'tapabarro-izq', 'bolomey', 43980, true, 'R-259691A', null, 2, false),
  ('bolomey-optico-izq', 'optico-izq', 'bolomey', 126100, true, 'R-21376', null, 2, false),
  ('bolomey-optico-der', 'optico-der', 'bolomey', 126100, true, 'R-21386', null, 2, false),
  ('bolomey-radiador', 'radiador', 'bolomey', 43700, true, 'R-23777', null, 2, false),
  ('bolomey-condensador', 'condensador', 'bolomey', 48800, true, 'R-237516', null, 2, false),
  ('bolomey-electroventilador', 'electroventilador', 'bolomey', 46800, true, 'R-2079944', null, 2, false),
  ('coroca-kit-mantencion', 'kit-mantencion', 'coroca', 40000, true, 'DEMO-1', null, null, true),
  ('coroca-pastillas', 'pastillas', 'coroca', 20000, true, 'DEMO-2', null, null, true),
  ('coroca-filtro-aire', 'filtro-aire', 'coroca', 10000, true, 'DEMO-3', null, null, true),
  ('coroca-yaris', 'kit-mantencion', 'coroca', 50000, true, 'DEMO-4', null, null, true);

insert into product_compatibility (offer_id, product_id, fitment) values
  ('comauto-capo', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY"}'),
  ('comauto-bisagra-izq', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"izquierdo"}'),
  ('comauto-bisagra-der', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"derecho"}'),
  ('comauto-chapa', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY"}'),
  ('comauto-mascara', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY"}'),
  ('comauto-frontal', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY"}'),
  ('comauto-optico-izq', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"izquierdo"}'),
  ('comauto-optico-der', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"derecho"}'),
  ('comauto-condensador', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"quotedForEngines":["K7M"]}'),
  ('comauto-radiador', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"quotedForEngines":["K7M"]}'),
  ('bolomey-capo', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY"}'),
  ('bolomey-tapabarro-izq', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"izquierdo"}'),
  ('bolomey-optico-izq', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"izquierdo"}'),
  ('bolomey-optico-der', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY","side":"derecho"}'),
  ('bolomey-radiador', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"quotedForEngines":["K9K"]}'),
  ('bolomey-condensador', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"quotedForEngines":["K7M"]}'),
  ('bolomey-electroventilador', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"quotedForEngines":["K7M"]}'),
  ('coroca-kit-mantencion', null, '{"make":"Renault","model":"Symbol","years":"ANY","phases":"ANY","engines":["K7M"]}'),
  ('coroca-pastillas', null, '{"make":"Renault","model":"Symbol","quotedForYears":[2018],"phases":["Fase II"],"engines":"ANY"}'),
  ('coroca-filtro-aire', null, '{"make":"Renault","model":"Symbol","years":"ANY","phases":"ANY","engines":["K7M"]}'),
  ('coroca-yaris', null, '{"make":"Toyota","model":"Yaris","years":"ANY","phases":"ANY","engines":"ANY"}'),
  (null, 'optico-izq-f1', '{"make":"Renault","model":"Symbol","years":{"from":2014,"to":2017},"phases":["Fase I"],"engines":"ANY","side":"izquierdo"}');

commit;
