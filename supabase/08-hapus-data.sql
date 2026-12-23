-- 08: hapus order dan customer beserta data turunannya. Jalankan SEBELUM mengunggah aplikasi versi baru.
-- 1) Data turunan ikut terhapus saat order atau customer dihapus.
do $$
declare r record;
begin
  for r in
    select c.conrelid::regclass as tbl, c.conname, a.attname as col, c.confrelid::regclass as ref
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confdeltype <> 'c'
      and ((c.conrelid = 'public.payments'::regclass      and a.attname = 'order_id')
        or (c.conrelid = 'public.package_items'::regclass and a.attname = 'order_id')
        or (c.conrelid = 'public.package_fees'::regclass  and a.attname = 'order_id')
        or (c.conrelid = 'public.orders'::regclass        and a.attname = 'customer_id')
        or (c.conrelid = 'public.packages'::regclass      and a.attname = 'customer_id')
        or (c.conrelid = 'public.reviews'::regclass       and a.attname = 'customer_id'))
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
    execute format('alter table %s add constraint %I foreign key (%I) references %s(id) on delete cascade', r.tbl, r.conname, r.col, r.ref);
  end loop;
end $$;

-- 2) Pengaman: hanya Super Admin yang boleh menghapus order (termasuk lewat penghapusan customer).
create or replace function public.guard_delete_order() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_super() then
    raise exception 'Hanya Super Admin yang boleh menghapus order.' using errcode = '42501';
  end if;
  return old;
end $$;
drop trigger if exists guard_delete_order on public.orders;
create trigger guard_delete_order before delete on public.orders
  for each row execute function public.guard_delete_order();

select 'OK' as hasil,
  (select count(*) from pg_constraint where contype='f' and confdeltype='c'
     and conrelid in ('public.payments'::regclass,'public.package_items'::regclass,'public.package_fees'::regclass,'public.orders'::regclass,'public.packages'::regclass,'public.reviews'::regclass)
     and conkey[1] in (select attnum from pg_attribute where attrelid=conrelid and attname in ('order_id','customer_id'))) as cascade_fk_6plus,
  (select count(*) from pg_trigger where tgname='guard_delete_order') as trigger_1;
