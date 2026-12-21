-- bawain_pls: migrasi 04 (menyelaraskan database dengan aplikasi)
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel seluruh isi file ini > Run.
-- Aman dijalankan ulang.

-- status barang di aplikasi memakai istilah sendiri
alter table public.order_items drop constraint if exists order_items_status_check;
alter table public.order_items add constraint order_items_status_check
  check (status in ('pending','purchased','processing','shipped','partial','received','cancelled'));
update public.order_items set status = 'purchased' where status = 'bought';

alter table public.order_items add column if not exists ref text not null default '';
alter table public.order_items add column if not exists grams numeric;
alter table public.order_items add column if not exists pos int not null default 0;

alter table public.payments add column if not exists created_at timestamptz not null default now();
alter table public.ledger   add column if not exists created_at timestamptz not null default now();

-- riwayat paket, riwayat pengiriman, cara kirim, pengambilan sendiri
alter table public.packages  add column if not exists history jsonb not null default '[]'::jsonb;
alter table public.shipments add column if not exists history jsonb not null default '[]'::jsonb;
alter table public.shipments add column if not exists deliv text not null default 'courier'
  check (deliv in ('courier','other','pickup'));
alter table public.shipments add column if not exists pickup text not null default '';

-- biaya packing: id dari aplikasi
alter table public.package_fees add column if not exists fid text;
update public.package_fees set fid = 'f' || id where fid is null;
create unique index if not exists package_fees_fid on public.package_fees(fid);

-- log aktivitas: nama pelaku dan teks yang tampil
alter table public.activity_log add column if not exists actor_name text not null default '';

alter table public.orders add column if not exists bill_goods boolean not null default true;

-- satu link per customer
alter table public.customers add column if not exists track_token text unique
  check (track_token is null or track_token ~ '^[0-9a-f]{32}$');

-- data halaman customer: tambah isi paket, berat per barang, dan cara kirim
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
      'vol_rate_kg', o.vol_rate_kg, 'vol_rate_100', o.vol_rate_100, 'cap', o.cap,
      'extra', o.extra, 'cancelled', o.cancelled, 'bill_goods', o.bill_goods, 'track_token', o.track_token),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id', i.id, 'name', i.name, 'variant', i.variant, 'qty', i.qty, 'rmb', i.rmb, 'grams', i.grams,
        'actual', i.actual, 'status', i.status, 'recv', i.recv, 'vol', i.vol, 'dl', i.dl, 'dw', i.dw, 'dh', i.dh)
        order by i.pos, i.id) from public.order_items i where i.order_id = o.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'date', p.date, 'type', p.type, 'amount', p.amount, 'method', p.method) order by p.date, p.id)
        from public.payments p where p.order_id = o.id), '[]'::jsonb),
    'packages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', k.id, 'grams', k.grams, 'status', k.status,
        'items', coalesce((select jsonb_agg(jsonb_build_object('order_id', pi.order_id, 'item_id', pi.item_id, 'qty', pi.qty))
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

-- satu link berisi semua pesanan satu customer (hanya dipanggil server)
create or replace function public.get_tracking_customer(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c public.customers;
begin
  if p_token is null or length(p_token) < 16 then return null; end if;
  select * into c from public.customers where track_token = p_token;
  if not found then return null; end if;
  return jsonb_build_object(
    'customer', jsonb_build_object('id', c.id, 'name', c.name),
    'orders', coalesce((select jsonb_agg(public.get_tracking(o.track_token) order by o.date desc, o.id desc)
                        from public.orders o where o.customer_id = c.id), '[]'::jsonb));
end $$;
revoke all on function public.get_tracking_customer(text) from public, anon, authenticated;
grant execute on function public.get_tracking_customer(text) to service_role;

-- cek: harus tampil 'OK'
select 'OK' as hasil,
  (select count(*) from information_schema.columns where table_name='shipments' and column_name in ('deliv','pickup','history')) as kolom_shipments_3,
  (select count(*) from pg_policies where schemaname='public') as kebijakan_35;
