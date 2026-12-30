create table if not exists categories (
  id text primary key,
  name text not null,
  description text not null default '',
  image text not null default '',
  sort int not null default 0
);

create table if not exists products (
  slug text primary key,
  name text not null,
  latin text,
  category_id text not null references categories(id),
  description text not null default '',
  care text,
  images text[] not null default '{}',
  popular boolean not null default false,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists variants (
  id text not null,
  product_slug text not null references products(slug) on delete cascade on update cascade,
  label text not null,
  price int not null check (price >= 0),
  sort int not null default 0,
  primary key (product_slug, id)
);

create table if not exists orders (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  delivery text not null check (delivery in ('pickup','shipping')),
  address text,
  city text,
  notes text,
  total int not null,
  status text not null default 'nuevo'
);

create table if not exists order_items (
  id bigserial primary key,
  order_id bigint not null references orders(id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  variant_label text not null,
  unit_price int not null,
  qty int not null check (qty > 0)
);

create table if not exists product_views (
  product_slug text not null,
  day date not null default current_date,
  views int not null default 0,
  primary key (product_slug, day)
);

create index if not exists orders_created_idx on orders (created_at desc);

create table if not exists images (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

-- Quién entra al panel y con qué permisos (ver src/lib/auth/roles.ts): total, admin o soporte.
-- Una cuenta de Neon Auth sin fila acá no tiene acceso al panel.
create table if not exists staff_roles (
  user_id uuid primary key references neon_auth."user"(id) on delete cascade,
  role text not null check (role in ('total', 'admin', 'soporte')),
  created_at timestamptz not null default now()
);

-- Secciones del inicio: orden, visibilidad y contenido (ver src/lib/home/sections.ts).
create table if not exists home_sections (
  id text primary key,
  sort int not null default 0,
  visible boolean not null default true,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ─── Tienda administrable (dic 2026). Todo aditivo: se puede correr más de una vez. ───

-- Subcategorías (un solo nivel) y visibilidad.
alter table categories add column if not exists parent_id text references categories(id);
alter table categories add column if not exists visible boolean not null default true;

-- Opciones del producto: [{"name":"Tamaño","values":["M12","M18"]}]. Agregados: slugs que se ofrecen en la ficha.
alter table products add column if not exists options jsonb not null default '[]';
alter table products add column if not exists addons text[] not null default '{}';

-- Ambiente ideal de la planta, para el recomendador (ver src/lib/plants/finder.ts). null = no se recomienda.
alter table products add column if not exists profile jsonb;

-- Cada variante es una combinación de opciones. stock null = no se controla.
alter table variants add column if not exists option_values text[] not null default '{}';
alter table variants add column if not exists sale_price int check (sale_price >= 0);
alter table variants add column if not exists stock int check (stock >= 0);
alter table variants add column if not exists image text not null default '';
alter table variants add column if not exists active boolean not null default true;

-- adjust_pct: negativo = descuento, positivo = recargo.
create table if not exists payment_methods (
  id serial primary key,
  name text not null,
  description text not null default '',
  adjust_pct int not null default 0 check (adjust_pct between -100 and 100),
  active boolean not null default true,
  sort int not null default 0
);

-- price null = a coordinar; 0 = sin cargo. free_from: envío gratis desde ese subtotal.
create table if not exists delivery_methods (
  id serial primary key,
  name text not null,
  description text not null default '',
  price int check (price >= 0),
  free_from int check (free_from >= 0),
  needs_address boolean not null default false,
  active boolean not null default true,
  sort int not null default 0
);

-- Datos del negocio y textos sueltos (ver src/lib/shop/settings.ts). Una sola fila.
create table if not exists settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- orders.delivery guarda el nombre de la forma de entrega (antes: 'pickup' o 'shipping').
alter table orders drop constraint if exists orders_delivery_check;
alter table orders add column if not exists subtotal int;
alter table orders add column if not exists payment_method text;
alter table orders add column if not exists payment_adjust int not null default 0;
alter table orders add column if not exists delivery_cost int;
alter table orders add column if not exists stock_applied boolean not null default false;
alter table order_items add column if not exists variant_id text;

-- Valores iniciales, solo si nunca se cargó nada. Los medios de pago arrancan ocultos hasta que el vivero los confirme.
insert into delivery_methods (name, description, price, needs_address, sort)
select * from (values
  ('Envío a domicilio', 'Según la zona', null::int, true, 0)
) v where not exists (select 1 from settings) and not exists (select 1 from delivery_methods);
insert into payment_methods (name, active, sort)
select * from (values ('Efectivo', false, 0), ('Transferencia bancaria', false, 1), ('Mercado Pago', false, 2)) v
where not exists (select 1 from settings) and not exists (select 1 from payment_methods);
insert into settings (id) values (1) on conflict do nothing;
