-- 07: foto profil pengguna. Jalankan SEBELUM mengunggah aplikasi versi baru.
alter table public.profiles add column if not exists photo text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_photo_len') then
    alter table public.profiles add constraint profiles_photo_len check (length(photo) <= 120000);
  end if;
end $$;
select 'OK' as hasil,
  (select count(*) from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='photo') as kolom_photo_1;
