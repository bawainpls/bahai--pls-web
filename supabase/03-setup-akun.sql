-- bawain_pls: aktivasi akun Admin China
-- Jalankan SETELAH kamu (Super Admin) mendaftar dan akun Admin China dibuat di Authentication > Users.
-- Ganti email di bawah dengan email Admin China yang sebenarnya, lalu Run.

update public.profiles
set active = true,
    role   = 'Admin China',
    name   = 'Li Wei'                 -- ganti dengan nama Admin China
where email = 'admin.china@contoh.com'; -- ganti dengan email Admin China

-- cek hasilnya: harus ada 1 Super Admin aktif dan 1 Admin China aktif
select name, email, role, active from public.profiles order by created_at;
