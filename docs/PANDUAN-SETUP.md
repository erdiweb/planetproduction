# Panduan pasang online (langkah yang hanya bisa dikerjakan erdy)

Semua gratis. Tidak perlu Node.js di komputer Anda. Waktu total sekitar 30-45 menit.
Yang dibutuhkan: satu akun Google (pemilik data) dan akun GitHub `erdiweb`.

Hasil akhirnya:

- Data di Google Sheet milik Anda, foto nota di Google Drive (privat).
- Server (API) di Google Apps Script, gratis dan tidak pernah dijeda.
- Aplikasi di alamat gratis `https://<nama>.pages.dev` dari Cloudflare Pages, bisa di-install di HP dan laptop.

---

## Langkah 1. Buat Google Sheet

1. Buka <https://sheets.new> dengan akun Google pemilik data.
2. Ganti nama file menjadi `Planet Production`.
3. Salin **Spreadsheet ID** dari alamat browser. Contoh alamat:
   `https://docs.google.com/spreadsheets/d/1AbC...xyz/edit` → ID-nya `1AbC...xyz` (bagian di antara `/d/` dan `/edit`).
4. Simpan ID ini di catatan. Sheet-nya biarkan kosong; isinya dibuat otomatis di Langkah 5.

## Langkah 2. Buat folder foto nota di Google Drive

1. Buka <https://drive.google.com>, klik **Baru → Folder**, beri nama `PLANET_NOTA_UPLOADS`.
2. Buka folder itu, salin **Folder ID** dari alamat: `https://drive.google.com/drive/folders/1XyZ...` → ID-nya `1XyZ...`.
3. **Jangan bagikan folder ini ke siapa pun.** Foto hanya dibuka lewat aplikasi. Folder `Arsip Nota` dibuat otomatis di dalamnya.

## Langkah 3. Tempel kode server ke Apps Script

1. Di Google Sheet tadi, klik menu **Ekstensi → Apps Script**. Tab baru terbuka.
2. Klik nama project di kiri atas, ganti jadi `Planet API`.
3. Di panel kiri ada file `Kode.gs` (atau `Code.gs`). Hapus semua isinya, lalu ganti nama file itu menjadi `config`.
4. Buka folder `apps-script` di repo (di GitHub: `erdiweb/planetproduction` → folder `apps-script`, atau di komputer `D:\ResolumeWorkspace\WEB-PLANET\apps-script` setelah `git pull`).
5. Untuk **setiap** file `.gs` berikut, klik **+ → Skrip**, beri nama yang sama tanpa `.gs`, lalu tempel seluruh isinya:

   `config`, `util`, `sheets`, `auth`, `core`, `foto`, `meta`, `router`, `schema`, `backup`, `health`, `seed`

   Di GitHub, buka file lalu klik tombol **Copy raw file** (ikon salin) supaya tersalin utuh.
6. Klik ikon roda gigi **Setelan project (Project Settings)**, centang **Tampilkan file manifes "appsscript.json"**. Kembali ke editor, buka `appsscript.json`, ganti seluruh isinya dengan isi file `apps-script/appsscript.json` dari repo.
7. Klik **Simpan** (ikon disket).

## Langkah 4. Isi Script Properties (rahasia server)

Di **Setelan project → Properti skrip → Tambah properti skrip**, isi:

| Properti | Isi |
|---|---|
| `SPREADSHEET_ID` | ID dari Langkah 1 |
| `NOTA_FOLDER_ID` | ID dari Langkah 2 |
| `PEPPER` | Teks acak panjang, minimal 32 karakter (misal ketik asal huruf dan angka). **Jangan pernah diubah** setelah ada akun, karena semua password jadi tidak cocok. Simpan salinannya di tempat aman. |
| `ENV` | `prod` |
| `ADMIN_PASSWORD_AWAL` | Password sementara untuk akun `admin`, minimal 8 karakter. Dihapus otomatis setelah dipakai. |

Klik **Simpan properti skrip**.

## Langkah 5. Siapkan sheet dan akun admin

Di editor Apps Script, di bagian atas ada pilihan fungsi dan tombol **Jalankan (Run)**.

1. Buka file `schema`, pilih fungsi **`siapkanSkema`**, klik **Jalankan**.
   - Pertama kali, Google meminta izin. Klik **Tinjau izin → pilih akun Anda → Lanjutan → Buka Planet API (tidak aman) → Izinkan**. Peringatan "tidak aman" muncul karena ini skrip buatan Anda sendiri, bukan aplikasi yang diverifikasi Google.
   - Cek Google Sheet: sekarang ada 11 sheet (`users`, `jadwal_orkes`, dll.). Fungsi ini aman dijalankan ulang.
2. Pilih fungsi **`buatAdminPertama`**, klik **Jalankan**. Akun `admin` dibuat dengan password dari `ADMIN_PASSWORD_AWAL`.
3. Buka file `backup`, pilih fungsi **`pasangTrigger`**, klik **Jalankan**. Ini memasang backup harian, pemeriksa foto publik harian, pemeriksa data mingguan, dan ekspor JSON bulanan.

## Langkah 6. Deploy API

1. Klik **Terapkan (Deploy) → Deployment baru**.
2. Klik ikon roda gigi di samping "Pilih jenis", pilih **Aplikasi web (Web app)**.
3. Isi: Deskripsi `v1`, **Jalankan sebagai: Saya (Me)**, **Yang memiliki akses: Siapa saja (Anyone)**.
4. Klik **Terapkan**. Salin **URL aplikasi web** yang berakhiran `/exec`.
5. Uji: buka URL itu di browser. Harus tampil `{"ok":true,"data":{"app":"planet-production",...}}`.

"Siapa saja" artinya alamat API bisa dipanggil dari internet, tetapi semua data tetap butuh login. Hak akses 4 role diperiksa di server.

**Kalau nanti kode server diperbarui:** tempel file yang berubah, lalu **Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan**. URL `/exec` tetap sama, jadi aplikasi tidak perlu diubah.

## Langkah 7. Pasang aplikasi di Cloudflare Pages (alamat gratis pages.dev)

1. Daftar gratis di <https://dash.cloudflare.com/sign-up> (cukup email).
2. Di dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Hubungkan akun GitHub `erdiweb`, pilih repo **`planetproduction`**.
4. Setelan build:
   - Project name: misalnya `planet-production` (ini jadi alamat `planet-production.pages.dev`; kalau sudah dipakai orang, pilih nama lain).
   - Production branch: `main`
   - Framework preset: `Vite` (atau None)
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Buka **Environment variables (advanced)**, tambahkan:
   - `VITE_API_URL` = URL `/exec` dari Langkah 6
   - `NODE_VERSION` = `22`
6. Klik **Save and Deploy**. Tunggu 1-2 menit. Cloudflare yang menjalankan build, jadi komputer Anda tidak perlu Node.js.
7. Buka `https://<nama-project>.pages.dev`.

Setiap kali ada perubahan yang digabung ke `main`, Cloudflare otomatis membangun ulang. Pengguna yang sedang membuka aplikasi akan melihat tulisan **"Versi baru tersedia → Muat ulang"**.

Kalau `VITE_API_URL` diubah, buka **Deployments → … → Retry deployment** supaya terpakai.

## Langkah 8. Masuk pertama kali dan buat akun tim

1. Buka alamat aplikasi, masuk dengan `admin` dan password awal. Aplikasi langsung meminta ganti password.
2. Menu **Pengaturan → + Akun baru**. Buat akun untuk tim, beri password sementara (mereka wajib menggantinya saat masuk pertama):

   | Orang | Role |
   |---|---|
   | Aan | Editor Orkes |
   | Erdy | Editor VL |
   | Kru | Crew |

3. Menu **Alat**: isi master alat dan jumlah stoknya. Cek bentrok alat memakai daftar ini.

## Langkah 9. Install di HP dan laptop

- **Android (Chrome):** buka alamat aplikasi → menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
- **iPhone (Safari):** tombol Bagikan → **Tambahkan ke Layar Utama**.
- **Laptop (Chrome/Edge):** ikon install di ujung kanan kolom alamat.

---

## Opsional: staging untuk uji coba

Ulangi Langkah 1-6 dengan Sheet dan folder kedua (`Planet Production STAGING`), isi `ENV` = `dev`, lalu jalankan fungsi **`seedDev`** (file `seed`). Ini mengisi data contoh: akun `admin`, `aan`, `erdy`, `crew` dengan password `planet123`, 12 alat, 40 orkes, 15 VL, 20 sewa, booking talent, dan 5 foto contoh. Jangan pernah menjalankan `seedDev` di spreadsheet produksi (fungsi menolak bila `ENV` bukan `dev` atau sheet sudah berisi akun).

Di Cloudflare, cabang selain `main` otomatis dapat alamat pratinjau. Untuk mengarahkannya ke API staging, isi `VITE_API_URL` di tab **Preview** pada Environment variables.

## Backup dan pemulihan

- Salinan spreadsheet harian ada di folder Drive **Planet Backup** (`Planet-harian-YYYY-MM-DD`, 30 terakhir disimpan).
- Ekspor JSON bulanan juga di folder itu (`planet-export-YYYY-MM.json`). Unduh dan simpan ke repo `backups/` bila ingin.
- Setiap Januari dibuat arsip tahun lalu (`Planet-<tahun>` dan `<tahun>.json`).
- **Pulihkan seluruh data:** buka salinan harian yang diinginkan → **File → Buat salinan** → ganti `SPREADSHEET_ID` di Script Properties ke ID salinan itu. Tidak perlu deploy ulang.
- **Pulihkan satu data yang terhapus:** buka sheet `arsip_hapus`, kolom `isi_json` berisi isi baris lengkap. Salin nilainya kembali ke sheet asal (sesuai nama kolom). Foto nota yang ikut terhapus ada di folder `Arsip Nota`.

## Uji di komputer (opsional, butuh Node.js)

```
npm install
npm test       # 19 uji otomatis untuk kode server (bentrok, hak akses, nomor, foto, dll.)
npm run dev    # aplikasi dengan server tiruan; akun admin/aan/erdy/crew, password planet123
```

Server tiruan menjalankan kode `apps-script/*.gs` yang sama persis dengan yang ditempel di Google, hanya Sheets dan Drive-nya diganti tiruan di browser.
