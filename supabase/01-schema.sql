-- bawain_pls: skema database Supabase (PostgreSQL)
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel seluruh isi file ini > Run.
-- Aman dijalankan ulang di proyek kosong. Jangan jalankan di proyek yang sudah berisi data asli.

create extension if not exists pgcrypto with schema extensions;

-- ---------- nomor urut berformat (ORD-0001 dst.) ----------
create sequence if not exists seq_customer;
create sequence if not exists seq_order;
create sequence if not exists seq_payment;
create sequence if not exists seq_package;
create sequence if not exists seq_ledger;
create sequence if not exists seq_review;

create or replace function public.next_code(prefix text, seq regclass, width int default 4)
returns text language sql as $$
  select prefix || lpad(nextval(seq)::text, width, '0')
$$;

-- ---------- pengguna dan izin ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text,
  phone text,
  role text not null default 'Admin China'
    check (role in ('Super Admin','Admin Indonesia','Admin China')),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.role_perms (
  role text not null check (role in ('Super Admin','Admin Indonesia','Admin China')),
  module text not null check (module in
    ('customers','orders','payments','purchasing','receiving','packing','shipping','finance','settings')),
  level smallint not null check (level between 0 and 2),   -- 0 tutup, 1 lihat, 2 ubah
  primary key (role, module)
);

insert into public.role_perms(role, module, level) values
 ('Super Admin','customers',2),('Super Admin','orders',2),('Super Admin','payments',2),
 ('Super Admin','purchasing',2),('Super Admin','receiving',2),('Super Admin','packing',2),
 ('Super Admin','shipping',2),('Super Admin','finance',2),('Super Admin','settings',2),
 ('Admin Indonesia','customers',2),('Admin Indonesia','orders',2),('Admin Indonesia','payments',2),
 ('Admin Indonesia','purchasing',1),('Admin Indonesia','receiving',2),('Admin Indonesia','packing',2),
 ('Admin Indonesia','shipping',2),('Admin Indonesia','finance',1),('Admin Indonesia','settings',0),
 ('Admin China','customers',0),('Admin China','orders',1),('Admin China','payments',0),
 ('Admin China','purchasing',2),('Admin China','receiving',2),('Admin China','packing',1),
 ('Admin China','shipping',0),('Admin China','finance',0),('Admin China','settings',0);

-- fungsi bantu (security definer agar bisa dipakai di kebijakan tanpa rekursi)
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

create or replace function public.perm(m text) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select rp.level from public.role_perms rp
                   where rp.role = public.my_role() and rp.module = m), 0)::int
$$;

create or replace function public.is_super() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'Super Admin', false)
$$;

-- akun pertama yang mendaftar otomatis menjadi Super Admin aktif; akun berikutnya nonaktif sampai disetujui
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare first_user boolean;
begin
  select not exists (select 1 from public.profiles) into first_user;
  insert into public.profiles(id, name, email, role, active)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
          new.email,
          case when first_user then 'Super Admin' else 'Admin China' end,
          first_user);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Super Admin terakhir tidak boleh dinonaktifkan atau diturunkan
create or replace function public.guard_last_super() returns trigger
language plpgsql as $$
begin
  if (old.role = 'Super Admin' and old.active)
     and (new.role <> 'Super Admin' or not new.active)
     and not exists (select 1 from public.profiles
                     where role = 'Super Admin' and active and id <> old.id) then
    raise exception 'Tidak bisa menonaktifkan Super Admin terakhir';
  end if;
  return new;
end $$;
create trigger trg_guard_last_super before update on public.profiles
  for each row execute function public.guard_last_super();

-- ---------- pengaturan ----------
create table public.settings (
  id smallint primary key default 1 check (id = 1),
  rate numeric not null default 2300,           -- kurs Rp per yuan
  fee_pct numeric not null default 10,
  rate_kg bigint not null default 90000,
  rate_100 bigint not null default 10000,
  vol_div int not null default 6000,
  vol_rate_kg bigint not null default 90000,
  vol_rate_100 bigint not null default 10000,
  pack_opts jsonb not null default '[]'::jsonb,
  pay_info text not null default ''
);
insert into public.settings(id, pack_opts) values (1,
  '[{"name":"Bubble wrap tambahan","price":5000},{"name":"Kardus tambahan","price":10000},{"name":"Packing kayu","price":50000}]');

-- ---------- customer ----------
create table public.customers (
  id text primary key default public.next_code('C-', 'seq_customer', 3),
  name text not null check (length(trim(name)) > 0),
  wa text not null default '',
  city text not null default '',
  address text not null default '',
  note text not null default '',
  social_type text check (social_type in ('instagram','threads')),
  social_handle text check (social_handle ~ '^[A-Za-z0-9._]{1,30}$'),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  check ((social_type is null) = (social_handle is null))
);

-- Admin China hanya perlu nama customer, bukan kontak dan alamat
create view public.customer_names with (security_invoker = false) as
  select id, name from public.customers where public.perm('orders') >= 1;

-- ---------- order ----------
create table public.orders (
  id text primary key default public.next_code('ORD-', 'seq_order', 4),
  customer_id text not null references public.customers(id),
  type text not null check (type in ('beli','titip')),
  platform text not null default '',
  date date not null default current_date,
  rate numeric not null,                 -- kurs yang dikunci untuk order ini
  fee_pct numeric not null default 0,
  rate_kg bigint,                        -- tarif titip yang dikunci
  rate_100 bigint,
  vol_div int,
  vol_rate_kg bigint,
  vol_rate_100 bigint,
  cap boolean not null default true,     -- sisa gram dibatasi maksimal tarif 1 kg
  extra bigint not null default 0,
  note text not null default '',
  cancelled boolean not null default false,
  track_token text not null unique default encode(extensions.gen_random_bytes(16),'hex'),  -- token link customer, 128 bit
  created_at timestamptz not null default now()
);
create index on public.orders(customer_id);
create index on public.orders(date);

create table public.order_items (
  id text primary key,
  order_id text not null references public.orders(id) on delete cascade,
  name text not null,
  variant text not null default '',
  link text not null default '',
  qty int not null check (qty > 0),
  rmb numeric not null default 0,
  idr bigint,                            -- harga satuan Rp (informasi, untuk titip)
  actual numeric,                        -- harga beli sebenarnya (yuan)
  bought_on date,
  status text not null default 'pending'
    check (status in ('pending','bought','partial','received','issue')),
  recv int not null default 0,
  cond text not null default '',
  vol boolean not null default false,
  dl numeric, dw numeric, dh numeric
);
create index on public.order_items(order_id);

create table public.order_history (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders(id) on delete cascade,
  at timestamptz not null default now(),
  text text not null,
  actor uuid references auth.users(id)
);
create index on public.order_history(order_id);

-- ---------- pembayaran ----------
create table public.payments (
  id text primary key default public.next_code('PAY-', 'seq_payment', 4),
  order_id text not null references public.orders(id),
  date date not null default current_date,
  type text not null check (type in ('DP','Pelunasan','Cicilan','Refund')),
  amount bigint not null check (amount > 0),
  method text not null default '',
  note text not null default ''
);
create index on public.payments(order_id);

-- ---------- paket dan pengiriman ----------
create table public.packages (
  id text primary key default public.next_code('PKG-', 'seq_package', 4),
  customer_id text not null references public.customers(id),
  grams int not null default 0 check (grams >= 0),
  note text not null default '',
  status text not null default 'waiting' check (status in ('waiting','progress','packed','ready')),
  created_at timestamptz not null default now()
);

create table public.package_items (
  package_id text not null references public.packages(id) on delete cascade,
  order_id text not null references public.orders(id),
  item_id text not null references public.order_items(id),
  qty int not null check (qty > 0),
  primary key (package_id, item_id)
);

create table public.package_fees (
  id bigint generated always as identity primary key,
  package_id text not null references public.packages(id) on delete cascade,
  order_id text not null references public.orders(id),
  label text not null,
  amount bigint not null check (amount > 0)
);

create table public.shipments (
  package_id text primary key references public.packages(id) on delete cascade,
  status text not null default 'waiting',
  method text not null default 'Handcarry'
    check (method in ('Handcarry','Kargo udara','Kargo laut','Lainnya')),
  courier text not null default '',
  checkout_url text not null default ''
    check (checkout_url = '' or checkout_url ~* '^https://'),
  tracking text not null default '',
  cost bigint not null default 0 check (cost >= 0),
  ship_date date,
  arrive_date date,
  notes text not null default ''
);

-- ---------- keuangan ----------
create table public.ledger (
  id text primary key default public.next_code('LED-', 'seq_ledger', 4),
  date date not null default current_date,
  dir text not null check (dir in ('in','out')),
  category text not null,
  amount bigint not null check (amount > 0),
  note text not null default ''
);

-- ---------- review ----------
create table public.reviews (
  id text primary key default public.next_code('RV-', 'seq_review', 4),
  order_id text not null unique references public.orders(id) on delete cascade,
  customer_id text not null references public.customers(id),
  rating smallint not null check (rating between 1 and 5),
  text text not null default '' check (length(text) <= 600),
  status text not null default 'shown' check (status in ('shown','hidden')),
  created_at timestamptz not null default now()
);

create table public.review_photos (
  id uuid primary key default gen_random_uuid(),
  review_id text not null references public.reviews(id) on delete cascade,
  drive_file_id text not null,
  sort smallint not null default 0 check (sort between 0 and 2),
  created_at timestamptz not null default now(),
  unique (review_id, sort)
);

create table public.activity_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid references auth.users(id),
  action text not null,
  entity text,
  entity_id text
);
