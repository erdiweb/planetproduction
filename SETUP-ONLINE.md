# Memasang Planet Production secara online

Panduan ini membuat aplikasi bisa dibuka tim dari HP dan laptop, dengan login,
dan data yang sama untuk semua orang. Semuanya memakai paket gratis:

- **Supabase**: database, login, dan tempat foto nota.
- **Vercel**: tempat aplikasi web (alamatnya seperti `planetproduction.vercel.app`).

Waktu yang dibutuhkan sekitar 15–20 menit.

## 1. Buat database di Supabase

1. Daftar atau masuk di https://supabase.com (bisa pakai akun GitHub).
2. Klik **New project**. Isi nama `planetproduction`, buat password database
   (simpan baik-baik), dan pilih region **Southeast Asia (Singapore)**.
3. Tunggu sampai project selesai dibuat.
4. Buka **SQL Editor** > **New query**. Salin seluruh isi file
   [`supabase/schema.sql`](supabase/schema.sql), tempel, lalu klik **Run**.
   Harus muncul "Success".

## 2. Atur login tim

1. Buka **Authentication** > **Sign In / Providers**. Matikan
   **Allow new users to sign up**, supaya orang luar tidak bisa mendaftar sendiri.
2. Buka **Authentication** > **Users** > **Add user** > **Create new user**.
   Isi email dan password untuk tiap anggota tim, dan centang
   **Auto Confirm User**. Ulangi untuk setiap orang.

## 3. Ambil alamat dan kunci Supabase

Buka **Project Settings** > **API Keys** (dan **Data API** untuk alamatnya). Catat:

- **Project URL**, contoh `https://abcdefgh.supabase.co`
- **Publishable key** (diawali `sb_publishable_...`). Kalau belum ada, kunci
  **anon** juga bisa dipakai.

Kunci ini aman dipakai di aplikasi web, karena data hanya bisa dibuka
setelah login. **Jangan** pakai kunci *secret* atau *service_role*.

## 4. Pasang aplikasi di Vercel

1. Daftar atau masuk di https://vercel.com dengan akun GitHub.
2. Klik **Add New…** > **Project**, lalu pilih repo `planetproduction`
   (izinkan Vercel membaca repo itu kalau diminta).
3. Framework akan terdeteksi sebagai **Vite**. Biarkan pengaturan build apa adanya.
4. Buka **Environment Variables** dan tambahkan:
   - `VITE_SUPABASE_URL` = Project URL dari langkah 3
   - `VITE_SUPABASE_KEY` = Publishable key dari langkah 3
5. Klik **Deploy**. Setelah selesai, Vercel memberi alamat aplikasinya.

Setiap ada perubahan baru di branch `main`, Vercel otomatis memperbarui aplikasinya.

## 5. Coba

Buka alamat dari Vercel, masuk dengan salah satu akun tim, lalu tambahkan satu
jadwal dengan foto nota. Buka dari HP dengan akun lain: jadwal yang sama harus
terlihat.

## Catatan

- Data yang dibuat sebelumnya di mode lokal (tersimpan di browser) **tidak**
  ikut pindah ke database online.
- Project Supabase gratis akan dijeda kalau tidak dipakai sekitar seminggu.
  Kalau terjadi, buka dashboard Supabase dan klik **Restore**. Data tetap aman.
- Paket gratis Supabase cukup untuk ribuan jadwal dan foto nota (foto otomatis
  diperkecil sekitar 100–300 KB).
- Menjalankan di komputer sendiri dengan database online: salin `.env.example`
  menjadi `.env.local`, isi kedua nilainya, lalu `npm run dev`.
