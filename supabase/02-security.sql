-- bawain_pls: keamanan tingkat baris (RLS) dan fungsi halaman customer
-- Jalankan SETELAH 01-schema.sql. Tempel di SQL Editor lalu Run.

-- ---------- aktifkan RLS di semua tabel ----------
alter table public.profiles       enable row level security;
alter table public.role_perms     enable row level security;
alter table public.settings       enable row level security;
alter table public.customers      enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.order_history  enable row level security;
alter table public.payments       enable row level security;
alter table public.packages       enable row level security;
alter table public.package_items  enable row level security;
alter table public.package_fees   enable row level security;
alter table public.shipments      enable row level security;
alter table public.ledger         enable row level security;
alter table public.reviews        enable row level security;
alter table public.review_photos  enable row level security;
alter table public.activity_log   enable row level security;

-- tamu (anon) tidak boleh menyentuh apa pun; hanya pengguna login yang dibatasi kebijakan
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke insert, update, delete on public.reviews, public.review_photos from authenticated;
grant update (status) on public.reviews to authenticated;
grant delete on public.reviews, public.review_photos to authenticated;
revoke all on public.customer_names from anon;
grant select on public.customer_names to authenticated;

-- ---------- profiles / izin ----------
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_super());
create policy profiles_write on public.profiles for update to authenticated
  using (public.is_super()) with check (public.is_super());

create policy perms_read on public.role_perms for select to authenticated
  using (public.my_role() is not null);
create policy perms_write on public.role_perms for all to authenticated
  using (public.is_super()) with check (public.is_super());

create policy settings_read on public.settings for select to authenticated
  using (public.my_role() is not null);
create policy settings_write on public.settings for update to authenticated
  using (public.perm('settings') >= 2) with check (public.perm('settings') >= 2);

-- ---------- customer ----------
create policy customers_read on public.customers for select to authenticated
  using (public.perm('customers') >= 1);
create policy customers_write on public.customers for all to authenticated
  using (public.perm('customers') >= 2) with check (public.perm('customers') >= 2);

-- ---------- order ----------
create policy orders_read on public.orders for select to authenticated
  using (public.perm('orders') >= 1);
create policy orders_write on public.orders for all to authenticated
  using (public.perm('orders') >= 2) with check (public.perm('orders') >= 2);

create policy items_read on public.order_items for select to authenticated
  using (public.perm('orders') >= 1 or public.perm('purchasing') >= 1
         or public.perm('receiving') >= 1 or public.perm('packing') >= 1);
create policy items_insert on public.order_items for insert to authenticated
  with check (public.perm('orders') >= 2);
create policy items_delete on public.order_items for delete to authenticated
  using (public.perm('orders') >= 2);
create policy items_update on public.order_items for update to authenticated
  using (public.perm('orders') >= 2 or public.perm('purchasing') >= 2 or public.perm('receiving') >= 2)
  with check (public.perm('orders') >= 2 or public.perm('purchasing') >= 2 or public.perm('receiving') >= 2);

create policy history_read on public.order_history for select to authenticated
  using (public.perm('orders') >= 1);
create policy history_add on public.order_history for insert to authenticated
  with check (actor = auth.uid() and (public.perm('orders') >= 2 or public.perm('purchasing') >= 2
    or public.perm('receiving') >= 2 or public.perm('packing') >= 2
    or public.perm('payments') >= 2 or public.perm('shipping') >= 2));

-- ---------- pembayaran ----------
create policy payments_read on public.payments for select to authenticated
  using (public.perm('payments') >= 1);
create policy payments_write on public.payments for all to authenticated
  using (public.perm('payments') >= 2) with check (public.perm('payments') >= 2);

-- ---------- paket dan pengiriman ----------
create policy packages_read on public.packages for select to authenticated
  using (public.perm('packing') >= 1 or public.perm('shipping') >= 1);
create policy packages_write on public.packages for all to authenticated
  using (public.perm('packing') >= 2) with check (public.perm('packing') >= 2);

create policy pkgitems_read on public.package_items for select to authenticated
  using (public.perm('packing') >= 1 or public.perm('shipping') >= 1);
create policy pkgitems_write on public.package_items for all to authenticated
  using (public.perm('packing') >= 2) with check (public.perm('packing') >= 2);

create policy pkgfees_read on public.package_fees for select to authenticated
  using (public.perm('packing') >= 1 or public.perm('shipping') >= 1);
create policy pkgfees_write on public.package_fees for all to authenticated
  using (public.perm('packing') >= 2) with check (public.perm('packing') >= 2);

create policy ship_read on public.shipments for select to authenticated
  using (public.perm('shipping') >= 1);
create policy ship_write on public.shipments for all to authenticated
  using (public.perm('shipping') >= 2) with check (public.perm('shipping') >= 2);

-- ---------- keuangan ----------
create policy ledger_read on public.ledger for select to authenticated
  using (public.perm('finance') >= 1);
create policy ledger_write on public.ledger for all to authenticated
  using (public.perm('finance') >= 2) with check (public.perm('finance') >= 2);

-- ---------- review (customer menulis lewat server, admin hanya mengelola) ----------
create policy reviews_read on public.reviews for select to authenticated
  using (public.perm('customers') >= 1 or public.perm('orders') >= 1);
create policy reviews_status on public.reviews for update to authenticated
  using (public.perm('customers') >= 2) with check (public.perm('customers') >= 2);
create policy reviews_del on public.reviews for delete to authenticated
  using (public.perm('customers') >= 2);

create policy rphotos_read on public.review_photos for select to authenticated
  using (public.perm('customers') >= 1 or public.perm('orders') >= 1);
create policy rphotos_del on public.review_photos for delete to authenticated
  using (public.perm('customers') >= 2);

-- ---------- log aktivitas ----------
create policy log_read on public.activity_log for select to authenticated
  using (public.is_super());
create policy log_add on public.activity_log for insert to authenticated
  with check (actor = auth.uid() and public.my_role() is not null);

-- ---------- fungsi untuk halaman customer (hanya dipanggil server dengan service_role) ----------
create or replace function public.get_tracking(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o public.orders; res jsonb;
begin
  if p_token is null or length(p_token) < 16 then return null; end if;
  select * into o from public.orders where track_token = p_token;
  if not found then return null; end if;
  select jsonb_build_object(
    'customer', (select jsonb_build_object('name', c.name) from public.customers c where c.id = o.customer_id),
    'order', jsonb_build_object(
      'id', o.id, 'type', o.type, 'platform', o.platform, 'date', o.date, 'rate', o.rate,
      'fee_pct', o.fee_pct, 'rate_kg', o.rate_kg, 'rate_100', o.rate_100, 'vol_div', o.vol_div,
      'vol_rate_kg', o.vol_rate_kg, 'vol_rate_100', o.vol_rate_100, 'cap', o.cap,
      'extra', o.extra, 'cancelled', o.cancelled),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id', i.id, 'name', i.name, 'variant', i.variant, 'qty', i.qty, 'rmb', i.rmb, 'idr', i.idr,
        'actual', i.actual, 'status', i.status, 'recv', i.recv, 'vol', i.vol, 'dl', i.dl, 'dw', i.dw, 'dh', i.dh)
        order by i.id) from public.order_items i where i.order_id = o.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object(
        'date', p.date, 'type', p.type, 'amount', p.amount, 'method', p.method) order by p.date, p.id)
        from public.payments p where p.order_id = o.id), '[]'::jsonb),
    'packages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', k.id, 'grams', k.grams, 'status', k.status,
        'fees', coalesce((select jsonb_agg(jsonb_build_object('label', f.label, 'amount', f.amount))
                          from public.package_fees f where f.package_id = k.id and f.order_id = o.id), '[]'::jsonb),
        'ship', (select jsonb_build_object('status', s.status, 'method', s.method, 'courier', s.courier,
                  'checkout_url', s.checkout_url, 'tracking', s.tracking,
                  'ship_date', s.ship_date, 'arrive_date', s.arrive_date)
                 from public.shipments s where s.package_id = k.id))
        order by k.id)
        from public.packages k
        where k.id in (select pi.package_id from public.package_items pi where pi.order_id = o.id)), '[]'::jsonb),
    'review', (select jsonb_build_object('id', r.id, 'rating', r.rating, 'text', r.text, 'created_at', r.created_at,
                 'photos', coalesce((select jsonb_agg(ph.id order by ph.sort) from public.review_photos ph
                                     where ph.review_id = r.id), '[]'::jsonb))
               from public.reviews r where r.order_id = o.id)
  ) into res;
  return res;
end $$;

-- order dianggap terkirim bila ada paket berisi barang order ini dengan status pengiriman delivered/done
create or replace function public.order_delivered(p_order text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.package_items pi
    join public.shipments s on s.package_id = pi.package_id
    where pi.order_id = p_order and s.status in ('delivered','done'))
$$;

create or replace function public.submit_review(p_token text, p_rating int, p_text text) returns text
language plpgsql security definer set search_path = public as $$
declare o public.orders; rid text;
begin
  if p_token is null or length(p_token) < 16 then raise exception 'Link tidak valid'; end if;
  select * into o from public.orders where track_token = p_token and not cancelled;
  if not found then raise exception 'Link tidak valid'; end if;
  if not public.order_delivered(o.id) then raise exception 'Review baru bisa ditulis setelah paket terkirim'; end if;
  if p_rating is null or p_rating not between 1 and 5 then raise exception 'Rating harus 1 sampai 5'; end if;
  if length(coalesce(p_text,'')) > 600 then raise exception 'Teks maksimal 600 karakter'; end if;
  if exists (select 1 from public.reviews where order_id = o.id) then raise exception 'Order ini sudah punya review'; end if;
  insert into public.reviews(order_id, customer_id, rating, text)
  values (o.id, o.customer_id, p_rating, coalesce(trim(p_text),'')) returning id into rid;
  return rid;
end $$;

-- hanya server (service_role) yang boleh memanggil fungsi halaman customer
revoke all on function public.get_tracking(text) from public, anon, authenticated;
revoke all on function public.submit_review(text, int, text) from public, anon, authenticated;
grant execute on function public.get_tracking(text) to service_role;
grant execute on function public.submit_review(text, int, text) to service_role;
