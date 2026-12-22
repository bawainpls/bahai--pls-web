-- bawain_pls: migrasi 05 (aman dijalankan berulang)
-- 1) Berat ditimbang sekali per invoice di Indonesia (bukan per barang)
-- 2) Review perlu disetujui admin sebelum tampil di halaman testimoni publik
-- Jalankan di Supabase: SQL Editor > New query > tempel semua > Run.

-- ---------- 1. penimbangan per invoice ----------
alter table public.orders add column if not exists weigh_mode text not null default 'item';
alter table public.orders add column if not exists weigh_g integer;
alter table public.orders add column if not exists weigh_at timestamptz;
alter table public.orders drop constraint if exists orders_weigh_mode_check;
alter table public.orders add constraint orders_weigh_mode_check check (weigh_mode in ('item','order'));
alter table public.orders drop constraint if exists orders_weigh_g_check;
alter table public.orders add constraint orders_weigh_g_check check (weigh_g is null or weigh_g between 1 and 500000);
-- order lama tetap 'item' (berat per barang). Order baru dari aplikasi memakai 'order'.

-- ---------- 2. review: menunggu persetujuan ----------
alter table public.reviews drop constraint if exists reviews_status_check;
alter table public.reviews add constraint reviews_status_check check (status in ('pending','shown','hidden'));
alter table public.reviews alter column status set default 'pending';
-- review yang sudah ada tidak diubah statusnya

-- ---------- data halaman customer: tambah info penimbangan ----------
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
      'extra', o.extra, 'cancelled', o.cancelled, 'bill_goods', o.bill_goods, 'track_token', o.track_token,
      'weigh_mode', o.weigh_mode, 'weigh_g', o.weigh_g, 'weigh_at', o.weigh_at),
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

-- cek hasil: harus satu baris OK, 3, 1
select 'OK' as hasil,
  (select count(*) from information_schema.columns where table_name='orders' and column_name in ('weigh_mode','weigh_g','weigh_at')) as kolom_orders_3,
  (select count(*) from pg_constraint where conname='reviews_status_check' and pg_get_constraintdef(oid) like '%pending%') as status_pending_1;
