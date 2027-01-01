-- 12: katalog produk dengan kategori bertingkat (kategori > sub-kategori > sub-sub-kategori).
-- Jalankan SEBELUM mengunggah aplikasi versi baru. Aman dijalankan berulang.

alter table public.catalog_folders add column if not exists parent_id text references public.catalog_folders(id) on delete restrict;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'catalog_folders_parent_check') then
    alter table public.catalog_folders add constraint catalog_folders_parent_check check (parent_id is null or parent_id <> id);
  end if;
end $$;
create index if not exists catalog_folders_parent_idx on public.catalog_folders(parent_id);
create index if not exists catalog_items_created_idx on public.catalog_items(created_at);

-- Versi awal SQL 10 membuat 5 folder contoh. Folder contoh yang masih utuh (nama belum diubah, belum ada produk, tanpa sub-kategori) dihapus,
-- karena kategori dibuat sendiri oleh pemilik toko. Folder yang sudah kamu ubah atau isi tidak disentuh.
delete from public.catalog_folders f
where ((f.id = 'f-snack' and f.name = 'Snack')
    or (f.id = 'f-fashion-anak' and f.name = 'Fashion anak')
    or (f.id = 'f-fashion-wanita' and f.name = 'Fashion wanita')
    or (f.id = 'f-high-end' and f.name = 'High end brand fashion')
    or (f.id = 'f-makeup' and f.name = 'Makeup'))
  and not exists (select 1 from public.catalog_items i where i.folder_id = f.id)
  and not exists (select 1 from public.catalog_folders c where c.parent_id = f.id);

select 'OK' as hasil,
  (select count(*) from information_schema.columns where table_schema='public' and table_name='catalog_folders' and column_name='parent_id') as kolom_parent_1,
  (select count(*) from public.catalog_folders) as jumlah_kategori;
