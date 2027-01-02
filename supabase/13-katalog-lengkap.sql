-- 13: katalog produk LENGKAP dalam satu kali jalan.
-- Isinya: tabel katalog (dari 10), pesanan masuk katalog (dari 11), kategori bertingkat (dari 12),
-- ditambah variasi produk dengan foto, label Trend / Promo / Recommended.
-- Aman dijalankan berulang dan aman walau SQL 10, 11, atau 12 belum pernah dijalankan.
-- Jalankan SEBELUM mengunggah aplikasi versi baru. Setelah selesai, hasil di bawah harus menampilkan kata OK.

-- 1. Kategori dan produk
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
create index if not exists catalog_items_created_idx on public.catalog_items(created_at);

-- 2. Kategori bertingkat
alter table public.catalog_folders add column if not exists parent_id text references public.catalog_folders(id) on delete restrict;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'catalog_folders_parent_check') then
    alter table public.catalog_folders add constraint catalog_folders_parent_check check (parent_id is null or parent_id <> id);
  end if;
end $$;
create index if not exists catalog_folders_parent_idx on public.catalog_folders(parent_id);

-- 3. Nomor WhatsApp untuk pesanan katalog dan tombol harga reseller
alter table public.settings add column if not exists wa_order text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'settings_wa_order_check') then
    alter table public.settings add constraint settings_wa_order_check check (wa_order ~ '^[0-9]{0,20}$');
  end if;
end $$;

-- 4. Pesanan masuk dari halaman katalog
create table if not exists public.catalog_requests (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  name text not null check (length(trim(name)) between 2 and 80),
  wa text not null check (wa ~ '^[0-9]{9,15}$'),
  address text not null default '' check (length(address) <= 400),
  note text not null default '' check (length(note) <= 200),
  items jsonb not null,
  total bigint not null check (total between 0 and 100000000000),
  status text not null default 'baru' check (status in ('baru','diproses','ditolak')),
  order_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists catalog_requests_status_idx on public.catalog_requests(status, created_at desc);

-- 5. BARU: label produk dan nama jenis variasi
alter table public.catalog_items add column if not exists trend boolean not null default false;
alter table public.catalog_items add column if not exists promo boolean not null default false;
alter table public.catalog_items add column if not exists rec boolean not null default false;
alter table public.catalog_items add column if not exists var_label text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'catalog_items_var_label_check') then
    alter table public.catalog_items add constraint catalog_items_var_label_check check (length(var_label) <= 30);
  end if;
end $$;

-- 6. BARU: variasi produk (ukuran, rasa, paket, isi per box) beserta foto dan harga sendiri (opsional)
create table if not exists public.catalog_variants (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  item_id text not null references public.catalog_items(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  price bigint check (price is null or price between 0 and 1000000000),
  in_stock boolean not null default true,
  pos int not null default 0,
  photo text not null default '' check (length(photo) <= 250000),
  photo_v bigint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists catalog_variants_item_idx on public.catalog_variants(item_id, pos);

-- 7. Semua tabel katalog hanya diakses lewat server aplikasi, tidak langsung dari browser.
alter table public.catalog_folders enable row level security;
alter table public.catalog_items enable row level security;
alter table public.catalog_requests enable row level security;
alter table public.catalog_variants enable row level security;
revoke all on public.catalog_folders from anon, authenticated;
revoke all on public.catalog_items from anon, authenticated;
revoke all on public.catalog_requests from anon, authenticated;
revoke all on public.catalog_variants from anon, authenticated;

-- 8. Kategori contoh dari SQL 10 versi awal dihapus kalau masih utuh (belum kamu ubah atau isi).
delete from public.catalog_folders f
where ((f.id = 'f-snack' and f.name = 'Snack')
    or (f.id = 'f-fashion-anak' and f.name = 'Fashion anak')
    or (f.id = 'f-fashion-wanita' and f.name = 'Fashion wanita')
    or (f.id = 'f-high-end' and f.name = 'High end brand fashion')
    or (f.id = 'f-makeup' and f.name = 'Makeup'))
  and not exists (select 1 from public.catalog_items i where i.folder_id = f.id)
  and not exists (select 1 from public.catalog_folders c where c.parent_id = f.id);

-- 9. Minta API Supabase membaca ulang struktur tabel supaya kolom dan tabel baru langsung terbaca.
notify pgrst, 'reload schema';

select case when
    (select count(*) from information_schema.tables where table_schema='public' and table_name in ('catalog_folders','catalog_items','catalog_requests','catalog_variants')) = 4
    and (select count(*) from information_schema.columns where table_schema='public' and table_name='catalog_items' and column_name in ('trend','promo','rec','var_label')) = 4
    and (select count(*) from information_schema.columns where table_schema='public' and table_name='catalog_folders' and column_name='parent_id') = 1
  then 'OK' else 'GAGAL, kirim tangkapan layar ini' end as hasil,
  (select count(*) from public.catalog_folders) as jumlah_kategori,
  (select count(*) from public.catalog_items) as jumlah_produk;
