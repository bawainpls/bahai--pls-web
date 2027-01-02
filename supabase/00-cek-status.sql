-- 00: CEK STATUS. Hanya membaca, tidak mengubah apa pun. Aman dijalankan kapan saja.
-- Tempel di Supabase > SQL Editor > Run. Setiap baris menunjukkan satu SQL: SUDAH atau BELUM dijalankan.
select no, isi, case when ok then 'SUDAH' else 'BELUM, jalankan file ' || file end as status
from (values
  ('07', 'foto profil pengguna', '07-foto-profil.sql',
    exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='photo')),
  ('08', 'hapus order dan customer', '08-hapus-data.sql',
    to_regprocedure('public.guard_delete_order()') is not null),
  ('09', 'harga barang Rupiah atau Yuan', '09-harga-rupiah.sql',
    exists (select 1 from information_schema.columns where table_schema='public' and table_name='order_items' and column_name='price_cur')),
  ('10', 'tabel katalog dan nomor WhatsApp pesanan', '10-katalog.sql atau 13-katalog-lengkap.sql',
    to_regclass('public.catalog_items') is not null and to_regclass('public.catalog_folders') is not null
    and exists (select 1 from information_schema.columns where table_schema='public' and table_name='settings' and column_name='wa_order')),
  ('11', 'pesanan masuk katalog dan berat per paket', '11-pesanan-katalog-timbang.sql',
    to_regclass('public.catalog_requests') is not null
    and exists (select 1 from information_schema.columns where table_schema='public' and table_name='package_items' and column_name='grams')),
  ('12', 'kategori bertingkat', '12-kategori-bertingkat.sql atau 13-katalog-lengkap.sql',
    exists (select 1 from information_schema.columns where table_schema='public' and table_name='catalog_folders' and column_name='parent_id')),
  ('13', 'variasi produk, Trend, Promo, Recommended', '13-katalog-lengkap.sql',
    to_regclass('public.catalog_variants') is not null
    and (select count(*) from information_schema.columns where table_schema='public' and table_name='catalog_items' and column_name in ('trend','promo','rec','var_label')) = 4)
) as t(no, isi, file, ok)
order by no;
