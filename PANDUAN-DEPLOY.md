# Panduan pasang bawain_pls (Supabase + GitHub + Vercel + Google Drive)

Urutan: A. Supabase  B. Google Drive  C. GitHub  D. Vercel  E. Domain  F. Uji.
Kunci rahasia hanya boleh ditempel di Vercel. Jangan kirim ke chat, jangan taruh di GitHub.

## A. Supabase (SQL Editor)
1. Pastikan `01-schema.sql` dan `02-security.sql` sudah pernah dijalankan (kamu sudah).
2. Jalankan `supabase/04-migrasi.sql` (New query, tempel semua, Run). Hasil akhir harus satu baris: hasil = OK, kolom_shipments_3 = 3, kebijakan_35 = 35.
3. Jalankan `supabase/05-berat-testimoni.sql` (New query, tempel semua, Run). Hasil akhir harus satu baris: hasil = OK, kolom_orders_3 = 3, status_pending_1 = 1.
3. Pastikan akun Admin China sudah dibuat (Authentication, Users, Add user, centang Auto Confirm) lalu jalankan `03-setup-akun.sql` dengan emailnya.
4. Authentication, Sign In / Providers: matikan "Allow new users to sign up".
5. Project Settings, API Keys: catat Project URL, publishable key, dan secret key.

## B. Google Drive (foto review)
1. console.cloud.google.com, buat project baru (mis. bawain-pls).
2. APIs and Services, Library, cari "Google Drive API", Enable.
3. IAM and Admin, Service Accounts, Create. Nama bebas. Selesai tanpa peran tambahan.
4. Buka service account itu, tab Keys, Add key, Create new key, JSON. File JSON terunduh. Itu rahasia.
5. Di file JSON ada `client_email`. Buka folder Drive foto review, Share, tambahkan email itu sebagai Editor.
6. Folder tetap private. Foto tampil lewat server aplikasi.

## C. GitHub
1. github.com, New repository, nama `bawain-pls`, Private.
2. Unggah seluruh isi folder proyek ini (kecuali node_modules dan .next; sudah dikecualikan oleh .gitignore). Cara mudah: Add file, Upload files, seret semua file dan folder.

## D. Vercel
1. vercel.com, Add New, Project, pilih repo `bawain-pls`, Framework: Next.js (terdeteksi otomatis).
2. Environment Variables, isi lima nama ini:
   - NEXT_PUBLIC_SUPABASE_URL = Project URL
   - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = publishable key
   - SUPABASE_SECRET_KEY = secret key (rahasia)
   - GOOGLE_SERVICE_ACCOUNT_JSON = isi seluruh file JSON dari langkah B4 (rahasia)
   - DRIVE_FOLDER_ID = 1urgO2PokJBRvc4ao29TFSoh2NPYTrqs5
3. Deploy. Vercel memberi alamat `xxx.vercel.app`.
4. Supabase, Authentication, URL Configuration: isi Site URL dengan alamat Vercel (lalu domain nanti).

## E. Domain .com
Beli di registrar (mis. Niagahoster, Namecheap, Cloudflare). Vercel, Settings, Domains, Add, ikuti DNS yang ditampilkan. Setelah aktif, ganti Site URL di Supabase.

## F. Uji sebelum dipakai
1. Buka `/login`, masuk sebagai pemilik. Buat satu customer dan satu order percobaan.
2. Masuk sebagai Admin China di browser lain: tidak boleh melihat pembayaran, keuangan, pengaturan.
3. Buka Customer, Detail, Buat link, lalu Kirim WA. Buka link itu di HP: semua pesanan customer muncul. Pada order percobaan, jadikan pengiriman "Terkirim", buka pesanannya dari link itu, kirim review dengan foto. Foto harus muncul di folder Drive dan di halaman Review customer.
4. Hapus data percobaan.

## Menambah pengguna baru
Supabase, Authentication, Users, Add user (Auto Confirm). Lalu di aplikasi menu User dan akses: aktifkan dan atur perannya.

## Mengubah aplikasi nanti
Kode sumber tampilan ada di `src/prototype.html`. Setelah mengubahnya jalankan `npm run build:client` (butuh Python 3), commit ke GitHub, Vercel otomatis memasang ulang.


## Pembaruan: berat per invoice dan halaman testimoni
Untuk memasang versi ini di aplikasi yang sudah berjalan:
1. Supabase: jalankan `supabase/05-berat-testimoni.sql` (hasil: OK, 3, 1). Data lama aman dan order lama tetap dihitung seperti sebelumnya.
2. GitHub: buka repositori, Add file, Upload files, seret semua isi folder proyek yang baru (termasuk subfolder), lalu Commit changes. File dengan nama sama otomatis diganti.
3. Vercel memasang versi baru sendiri dalam 1 sampai 3 menit. Tidak ada variabel baru.
4. Cek: buat order baru (invoice awal tampil "Menunggu penimbangan"), isi berat di detail order, lalu buka `/testimoni`.

Cara kerja:
- Order baru tidak punya berat per barang. Berat satu invoice diisi di detail order (kotak Penimbangan di Indonesia) setelah barang sampai di Indonesia dan sebelum packing. Biaya berat dan volume masuk invoice akhir bersama ongkir kurir dan packing.
- Paket tidak bisa dibuat sebelum order-nya ditimbang. Daftar yang menunggu muncul di halaman Packing.
- Review baru berstatus Menunggu persetujuan. Setelah kamu Setujui di menu Review customer, review tampil di `/testimoni` dengan nama disamarkan, foto, teks, dan bintang.


## Pembaruan: kurs dan tarif otomatis, aturan 700 gr, volume per liter
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/06-tarif-volume.sql` (hasil: OK, 2).
2. GitHub: unggah isi folder proyek yang baru (Add file, Upload files), Commit changes. Vercel memasang sendiri.
3. Buka Pengaturan (Super Admin): cek kurs, fee, tarif berat per 1 kg dan per 100 gr, serta tarif volume per liter (awal Rp 6.000). Nilai ini otomatis dipakai semua order baru, jadi tidak perlu diisi lagi saat membuat order. Ubah kapan saja; order lama tetap memakai nilai saat dibuat.
4. Aturan berat: sisa di bawah 1 kg dihitung per 100 gr sampai 700 gr. Sisa di atas 700 gr dihitung 1 kg penuh.
5. Volume: panjang x lebar x tinggi (cm) dibagi 1.000 menjadi liter, dikali tarif per liter. Contoh 15 x 15 x 15 cm = 3,375 liter x Rp 6.000 = Rp 20.250.

## Pembaruan: logo bawain_pls dan foto profil
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/07-foto-profil.sql` (hasil: OK, 1).
2. GitHub: unggah isi folder proyek yang baru (termasuk file logo di folder `public`), Commit changes.
3. Logo baru tampil di halaman login, menu samping, invoice, halaman customer, `/testimoni`, dan ikon tab browser. Setelah pembaruan, muat ulang halaman dengan Ctrl+Shift+R (ikon tab kadang butuh beberapa saat).
4. Foto profil: klik lingkaran di pojok atas, lalu Ganti foto. Setiap pengguna mengganti foto miliknya sendiri. Foto dipotong persegi dan dikecilkan otomatis.

## Pembaruan: hapus order dan customer permanen
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/08-hapus-data.sql` (hasil: OK, cascade_fk_6plus 6 atau lebih, trigger_1 = 1).
2. GitHub: unggah isi folder proyek yang baru, Commit changes.
3. Hanya Super Admin yang melihat tombol Hapus permanen (di detail order dan detail customer). Admin lain tidak bisa, dan database ikut menolak.
4. Menghapus order ikut menghapus barang, pembayaran, riwayat, review, dan paket yang hanya berisi order itu. Menghapus customer ikut menghapus semua order miliknya. Foto review di Google Drive ikut dihapus otomatis.

## Pembaruan: harga barang bisa dalam Rupiah
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/09-harga-rupiah.sql` (hasil: OK, kolom_price_cur_1 = 1).
2. GitHub: unggah isi folder proyek yang baru, Commit changes.
3. Di form order, setiap barang punya pilihan Mata uang harga (Yuan atau Rupiah). Barang berharga Rupiah tidak dikali kurs.

## Pembaruan: katalog produk fix price (awalnya bernama Katalog barang)
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/10-katalog.sql` (hasil: OK, tabel_2 = 2, jumlah_kategori = 0. SQL ini tidak lagi membuat kategori contoh).
2. GitHub: unggah isi folder proyek yang baru, Commit changes.
3. Admin: menu Katalog produk. Kelola kategori, tambah produk (foto, harga Rupiah, deskripsi, link toko asal, tersedia atau habis, tampil atau sembunyi).
4. Isi Nomor WhatsApp untuk pesanan katalog di Pengaturan bisnis (format 08... atau 628...).
5. Link untuk customer: `https://alamat-aplikasi/katalog` (tombol Salin link katalog). Halaman ini tidak butuh login dan hanya menampilkan barang yang berstatus tampil, tanpa link toko asal.
6. Di katalog admin, centang beberapa barang lalu klik Buat order dari pilihan untuk membuat order dengan harga Rupiah.

## Pembaruan: pesanan masuk dari katalog, penimbangan per paket, tanpa ongkos berat
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/11-pesanan-katalog-timbang.sql` (hasil: OK, tabel_catalog_requests_1 = 1, kolom_grams_1 = 1).
2. GitHub: unggah isi folder proyek yang baru, Commit changes. Tunggu Vercel Ready, lalu Ctrl+Shift+R.
3. Pesanan masuk: di halaman `/katalog` customer menekan Kirim pesanan ke sistem (isi nama dan WhatsApp). Pesanan muncul di Katalog produk, tombol Pesanan masuk (ada angka merah di menu). Klik Jadikan order: customer dicari atau dibuat otomatis dari nomor WhatsApp, lalu form order terisi dengan barang berharga Rupiah. Harga dihitung ulang di server dari katalog. Satu perangkat dibatasi 5 pesanan per 10 menit. Tombol WhatsApp tetap ada.
4. Penimbangan: di form order ada pilihan Per paket (bawaan), Satu kali per invoice, atau Tanpa ongkos berat. Per paket: timbang saat packing hanya barang yang dicentang, biaya berat masuk invoice per paket, jadi pengiriman terpisah atau pesanan susulan aman. Order lama tidak berubah.
5. Packing: pilih customer dulu (ada pencarian), centang barang, isi berat (opsional, bisa diisi nanti di detail paket), lalu Buat paket.

## Pembaruan: Katalog produk gaya marketplace, kategori bertingkat, impor daftar harga
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase: jalankan `supabase/12-kategori-bertingkat.sql` (hasil: OK, kolom_parent_1 = 1). SQL ini juga menghapus 5 folder contoh lama (Snack, Fashion anak, Fashion wanita, High end brand fashion, Makeup) kalau masih utuh: namanya belum kamu ubah dan belum ada produknya. Yang sudah kamu ubah atau isi tidak disentuh.
2. GitHub: unggah isi folder proyek yang baru, Commit changes. Tunggu Vercel Ready, lalu Ctrl+Shift+R.
3. Menu Barang sekarang bernama Katalog produk. Kategori dibuat sendiri oleh admin: tombol Kelola kategori, isi nama, lalu pilih Letakkan di. Contoh: Tas, lalu MUVA di dalam Tas. Sepatu, lalu Sepatu wanita di dalam Sepatu, lalu Heels, Flatshoes, Sandal di dalam Sepatu wanita. Maksimal 3 tingkat. Kategori bisa diganti nama atau dipindah kapan saja. Kategori yang masih punya sub-kategori tidak bisa dihapus.
4. Halaman customer `/katalog` bernama Katalog @bawainpls (judul di halaman dan di tab browser). Bentuknya marketplace: daftar kategori di kiri, sub-kategori dan produk di kanan, pencarian, urutkan, detail produk, keranjang, lalu Kirim pesanan atau Pesan lewat WhatsApp. Kategori tanpa produk tampil otomatis tersembunyi dari customer.
5. Impor daftar harga: Katalog produk, tombol Impor daftar. Tempel satu produk per baris dengan format `nama | harga | varian` (varian boleh kosong). Bawaannya harga dalam Rupiah dan langsung dipakai sebagai harga jual, contoh `Mini Bag | 1760000 | Cokelat` atau `Boston Bag | Rp 1.940.000`. Pilih kategori tujuan, cek pratinjau, lalu Impor. Kalau harga di daftar masih yuan, ganti pilihan Harga di daftar ke Yuan: harga jual dihitung yuan x kurs + tambahan lalu dibulatkan ke atas (isian kurs, tambahan, dan pembulatan muncul di form). Produk yang namanya dan variannya sudah ada di kategori itu dilewati. Foto ditambahkan nanti lewat tombol Ubah di tiap produk.
6. Untuk memindahkan banyak produk ke kategori lain: centang produknya, pilih Pindahkan ke..., klik Pindahkan.

## Pembaruan: katalog tersimpan di semua perangkat, variasi produk, Trend/Promo/Recommended, harga reseller
Urutan penting: jalankan SQL dulu, baru unggah aplikasi.
1. Supabase, SQL Editor: jalankan `supabase/13-katalog-lengkap.sql`. Satu file ini sudah memuat isi SQL 10, 11 (bagian katalog), dan 12, jadi aman walau salah satunya belum pernah dijalankan. Aman dijalankan berulang. Hasil yang benar: kolom `hasil` berisi OK.
2. Untuk mengecek SQL mana yang sudah dan belum dijalankan: tempel `supabase/00-cek-status.sql` di SQL Editor (hanya membaca, tidak mengubah apa pun). Setiap baris bertuliskan SUDAH atau BELUM beserta nama file yang perlu dijalankan.
3. GitHub: unggah isi folder proyek yang baru, Commit changes. Tunggu Vercel Ready, lalu Ctrl+Shift+R.
4. Variasi produk: di Tambah produk atau Ubah produk ada bagian Variasi produk. Isi Jenis variasi (contoh Ukuran, Rasa, Paket), lalu tambah variasi satu per satu atau ketik sekaligus `S, M, L, XL` lalu Tambahkan. Tiap variasi punya nama, harga sendiri (boleh kosong, artinya sama dengan harga produk), stok tersedia atau habis, dan foto (klik kotak foto di kirinya, misalnya foto tiap rasa). Customer memilih variasi dan jumlahnya di detail produk, dan bisa memesan beberapa variasi sekaligus. Server menghitung ulang harga dari variasi yang dipilih.
5. Label produk: di form produk centang Promo, Trend, atau Recommended. Untuk banyak produk sekaligus: centang produknya di daftar, pilih Label produk..., lalu Terapkan. Promo dan Trend tampil sebagai barisan di bagian atas beranda katalog. Recommended tampil paling depan di kategorinya, dengan strip Recommended di atas daftar kategori. Customer juga bisa menekan chip Promo, Trend, atau Recommended untuk melihat semua produk berlabel itu.
6. Tulisan Special Price for reseller dan tombol Tanya harga reseller ada di atas beranda katalog dan di bawah tiap halaman kategori. Tombol ini membuka WhatsApp ke nomor admin dengan pesan menanyakan harga reseller. Tombol hanya tampil kalau nomor WhatsApp katalog sudah diisi: Pengaturan bisnis, kolom nomor WhatsApp pesanan katalog.

### Kalau katalog yang diunggah hilang atau tidak sama di perangkat lain
Penyebab yang paling sering: SQL katalog belum lengkap di Supabase, atau membuka pratinjau di Claude (pratinjau hanya menyimpan data di browser itu sendiri, tidak di server). Cek dulu:
- Buka aplikasi lewat alamat Vercel (`...vercel.app`), bukan lewat pratinjau Claude.
- Jalankan `00-cek-status.sql`. Kalau ada baris BELUM, jalankan `13-katalog-lengkap.sql`, lalu muat ulang aplikasi (Ctrl+Shift+R).
- Kalau ada kotak merah di halaman Katalog produk, baca isinya: itu menjelaskan SQL mana yang kurang.
Produk yang sebelumnya sudah berhasil tersimpan biasanya masih ada di database dan muncul lagi setelah SQL 13 dijalankan dan aplikasi terbaru diunggah.

## Link customer minta login Vercel?
Itu fitur Deployment Protection Vercel, bukan aplikasi ini. Vercel, buka proyek, Settings, Deployment Protection, matikan Vercel Authentication, Save. Login aplikasi untuk admin tetap berlaku. Atau pasang domain sendiri di Vercel (domain produksi sendiri tidak terkunci).
