-- 10: katalog barang fix price (folder, barang, nomor WhatsApp pesanan). Jalankan SEBELUM mengunggah aplikasi versi baru.
create table if not exists public.catalog_folders (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  name text not null check (length(trim(name)) between 1 and 40),
  pos int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.catalog_items (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  folder_id text references public.catalog_folders(id) on delete set null,
  name text not null check (length(trim(name)) between 1 and 120),
  variant text not null default '' check (length(variant) <= 120),
  description text not null default '' check (length(description) <= 1000),
  price bigint not null check (price between 0 and 1000000000),
  in_stock boolean not null default true,
  active boolean not null default true,
  link text not null default '' check (link = '' or link ~ '^https://'),
  photo text not null default '' check (length(photo) <= 250000),
  photo_v bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists catalog_items_folder_idx on public.catalog_items(folder_id);
-- Tidak ada policy: tabel ini hanya diakses lewat server aplikasi (service role), tidak langsung dari browser.
alter table public.catalog_folders enable row level security;
alter table public.catalog_items enable row level security;
revoke all on public.catalog_folders from anon, authenticated;
revoke all on public.catalog_items from anon, authenticated;

alter table public.settings add column if not exists wa_order text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'settings_wa_order_check') then
    alter table public.settings add constraint settings_wa_order_check check (wa_order ~ '^[0-9]{0,20}$');
  end if;
end $$;

insert into public.catalog_folders (id, name, pos) values
  ('f-snack', 'Snack', 1), ('f-fashion-anak', 'Fashion anak', 2), ('f-fashion-wanita', 'Fashion wanita', 3),
  ('f-high-end', 'High end brand fashion', 4), ('f-makeup', 'Makeup', 5)
on conflict (id) do nothing;

select 'OK' as hasil,
  (select count(*) from information_schema.tables where table_schema='public' and table_name in ('catalog_folders','catalog_items')) as tabel_2,
  (select count(*) from public.catalog_folders) as folder_awal_5;
