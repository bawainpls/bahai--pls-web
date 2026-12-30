-- 11: pesanan masuk dari katalog, penimbangan per paket, dan opsi tanpa ongkos berat.
-- Jalankan SEBELUM mengunggah aplikasi versi baru.

-- 1. Pesanan masuk dari halaman katalog (hanya diakses lewat server aplikasi)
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
alter table public.catalog_requests enable row level security;
revoke all on public.catalog_requests from anon, authenticated;

-- 2. Cara penimbangan: item (lama), order (satu kali per invoice), batch (per paket), none (tanpa ongkos berat)
alter table public.orders drop constraint if exists orders_weigh_mode_check;
alter table public.orders add constraint orders_weigh_mode_check check (weigh_mode in ('item','order','batch','none'));

-- 3. Berat barang per paket (dibagi ke baris barang di paket itu)
alter table public.package_items add column if not exists grams int not null default 0;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'package_items_grams_check') then
    alter table public.package_items add constraint package_items_grams_check check (grams between 0 and 500000);
  end if;
end $$;

-- 4. Halaman pelacakan customer ikut membawa berat per paket
create or replace function public.get_tracking(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o public.orders; res jsonb;
begin
  if p_token is null or length(p_token) < 16 then return null; end if;
  select * into o from public.orders where track_token = p_token;
  if not found then return null; end if;
  select jsonb_build_object(
    'customer', (select jsonb_build_object('id', c.id, 'name', c.name) from public.customers c where c.id = o.customer_id),
    'order', jsonb_build_object(
      'id', o.id, 'customer_id', o.customer_id, 'type', o.type, 'platform', o.platform, 'date', o.date, 'rate', o.rate,
      'fee_pct', o.fee_pct, 'rate_kg', o.rate_kg, 'rate_100', o.rate_100, 'vol_div', o.vol_div,
      'vol_rate_kg', o.vol_rate_kg, 'vol_rate_100', o.vol_rate_100, 'vol_rate_l', o.vol_rate_l, 'cap', o.cap,
      'extra', o.extra, 'cancelled', o.cancelled, 'bill_goods', o.bill_goods, 'track_token', o.track_token,
      'weigh_mode', o.weigh_mode, 'weigh_g', o.weigh_g, 'weigh_at', o.weigh_at),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id', i.id, 'name', i.name, 'variant', i.variant, 'qty', i.qty, 'rmb', i.rmb, 'price_cur', i.price_cur, 'grams', i.grams,
        'actual', i.actual, 'status', i.status, 'recv', i.recv, 'vol', i.vol, 'dl', i.dl, 'dw', i.dw, 'dh', i.dh)
        order by i.pos, i.id) from public.order_items i where i.order_id = o.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'date', p.date, 'type', p.type, 'amount', p.amount, 'method', p.method) order by p.date, p.id)
        from public.payments p where p.order_id = o.id), '[]'::jsonb),
    'packages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', k.id, 'grams', k.grams, 'status', k.status,
        'items', coalesce((select jsonb_agg(jsonb_build_object('order_id', pi.order_id, 'item_id', pi.item_id, 'qty', pi.qty, 'g', pi.grams))
                           from public.package_items pi where pi.package_id = k.id and pi.order_id = o.id), '[]'::jsonb),
        'fees', coalesce((select jsonb_agg(jsonb_build_object('id', f.fid, 'order_id', f.order_id, 'label', f.label, 'amount', f.amount))
                          from public.package_fees f where f.package_id = k.id and f.order_id = o.id), '[]'::jsonb),
        'ship', (select jsonb_build_object('status', s.status, 'method', s.method, 'courier', s.courier,
                  'checkout_url', s.checkout_url, 'tracking', s.tracking, 'deliv', s.deliv, 'pickup', s.pickup,
                  'ship_date', s.ship_date, 'arrive_date', s.arrive_date)
                 from public.shipments s where s.package_id = k.id))
        order by k.id)
        from public.packages k
        where k.id in (select pi.package_id from public.package_items pi where pi.order_id = o.id)), '[]'::jsonb),
    'review', (select jsonb_build_object('id', r.id, 'order_id', r.order_id, 'customer_id', r.customer_id,
                 'rating', r.rating, 'text', r.text, 'created_at', r.created_at, 'status', r.status,
                 'photos', coalesce((select jsonb_agg(ph.id order by ph.sort) from public.review_photos ph
                                     where ph.review_id = r.id), '[]'::jsonb))
               from public.reviews r where r.order_id = o.id)
  ) into res;
  return res;
end $$;
revoke all on function public.get_tracking(text) from public, anon, authenticated;
grant execute on function public.get_tracking(text) to service_role;

-- cek hasil: satu baris OK, 1, 1
select 'OK' as hasil,
  (select count(*) from information_schema.tables where table_schema='public' and table_name='catalog_requests') as tabel_catalog_requests_1,
  (select count(*) from information_schema.columns where table_schema='public' and table_name='package_items' and column_name='grams') as kolom_grams_1;
