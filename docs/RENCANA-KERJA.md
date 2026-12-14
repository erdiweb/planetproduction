# Rencana Kerja Planet Production

Tanggal: 2026-12-14. Status: **revisi 2. Fase 1-5 dan bagian kode Fase 6-7 dibangun di PR #2; Fase 0, 6 (deploy), dan 8 menunggu akun erdy (lihat `docs/PANDUAN-SETUP.md`).** Tanpa migrasi, tanpa mode offline.

Rancangan ada di `docs/RANCANGAN.md`. Semua kode di repo `erdiweb/planetproduction`.
Kode GAS-PLANET lama hanya dibaca sebagai acuan, tidak diedit, tidak dimigrasi.

## Global constraints

- Tidak ada mode offline. Hapus `Planet-Production.html`, `supabase/`, dan skrip `build:offline`.
- Saat pengembangan, API tiruan (mock) aktif hanya bila `VITE_API_URL` kosong di mode dev. Itu alat uji, bukan fitur pengguna.
- Jangan menambah dependensi baru tanpa alasan yang ditulis di commit.
- Semua tanggal `YYYY-MM-DD`. Semua uang bilangan bulat rupiah.
- Semua akses data lewat `src/lib/api.js`. Tidak ada `fetch` di komponen.
- API selalu membalas HTTP 200 dengan `{ok, data|error}`.
- Setiap task selesai harus punya bukti uji, bukan hanya "sudah dibuat".

## Review focus

1. Jam sibuk: dua orang menyimpan jadwal di tanggal yang sama. Satu harus menang, satu dapat pesan jelas.
2. Jadwal batal: tanggalnya harus bisa dipakai jadwal baru.
3. Alat: dua acara beririsan memakai alat yang stoknya kurang. Simpan harus ditolak.
4. Foto: akun Crew dan pengunjung tanpa token harus gagal membuka.
5. Tahun baru: nomor kembali ke 0001, data tahun lalu tetap ada dan bisa dibuka.

## Fase 0 — Persiapan (dikerjakan erdy, panduan ditulis Claude)

- [ ] Buat Google Sheet kosong `Planet Production`. Catat Spreadsheet ID.
- [ ] Buat folder Drive `PLANET_NOTA_UPLOADS` dan `Arsip Nota`. Catat Folder ID.
- [ ] Buka Extensions > Apps Script dari sheet itu. Salin-tempel file dari `apps-script\` satu per satu (tanpa clasp).
- [ ] Deploy web app: execute as Me, access Anyone. Catat URL `/exec`.
- [ ] Buat spreadsheet kedua untuk staging dengan deployment kedua.
- [ ] Isi Script Properties: `SPREADSHEET_ID`, `NOTA_FOLDER_ID`, `PEPPER`, `ENV`.

Bukti: `curl` ke URL `/exec` membalas `{"ok":true}`.

## Fase 1 — Skema sheet

File: `apps-script/schema.gs`

- [ ] Buat sheet `sessions`, `counters`, `app_config`, `alat`, `rental_jadwal`, `arsip_hapus`.
- [ ] Buat semua sheet di RANCANGAN bagian 8 dengan header lengkap.
- [ ] Buat akun admin pertama dengan `must_change_password`.
- [ ] Tulis `schema.gs` idempoten: aman dijalankan ulang, tidak menghapus data.

Bukti: jalankan dua kali, hasil sama, tidak ada data hilang.

## Fase 2 — Auth dan sesi

File: `apps-script\api_auth.gs`, `apps-script\api_util.gs`

- [ ] `hashPassword` HMAC-SHA256 + salt + pepper.
- [ ] `login`: cek hash, status `Aktif`, rate limit 10 gagal / 15 menit.
- [ ] `logout`: hapus baris sesi.
- [ ] `requireSession(token, menu, tulis)`: cek hash token, kedaluwarsa 12 jam, role matrix.
- [ ] `changePassword` dan `must_change_password`.
- [ ] Nonaktifkan user mematikan semua sesinya.

Bukti: login 4 role, token salah ditolak, sesi kedaluwarsa ditolak, crew tidak bisa menulis.

## Fase 3 — API inti

File: `api_router.gs`, `api_meta.gs`, `api_orkes.gs`, `api_teknis.gs`, `api_vl.gs`, `api_talent.gs`, `api_artis.gs`, `api_rental.gs`, `api_alat.gs`, `api_log.gs`

- [ ] `doPost` router: `{action, token, payload}`. `doGet` hanya health.
- [ ] `meta.bootstrap`: user, saran autocomplete, counter, pengaturan.
- [ ] Orkes: `list`, `get`, `save`, `status`, `delete`.
- [ ] Teknis: `save` + sinkron VL otomatis.
- [ ] VL: `list`, `get`, `save`, `status`, `delete`.
- [ ] Talent: `gigList`, `add`, `remove`, `collectiveSave`, `kunciTanggal`.
- [ ] Artis: `list` per orang.
- [ ] Rental: `list`, `get`, `save`, `status`, `delete`.
- [ ] Alat: `list`, `save`, `hapus`.
- [ ] Semua tulis: `LockService` 10 detik, `request_id` anti dobel, cek `versi` anti timpa.
- [ ] Cek bentrok: talent, pemain, alat, dengan rentang tanggal.
- [ ] Aturan bisnis ditulis ulang bersih dengan acuan GAS-PLANET lama. Tidak ada salin-tempel kode lama.

Bukti: setiap action diuji lewat `curl`/Postman tanpa UI.

## Fase 4 — Foto privat

File: `apps-script\api_foto.gs`, `src/lib/foto.js`

- [ ] Unggah: validasi tipe dan ukuran, buat thumbnail 400px dan versi 1600px, simpan ke Drive tanpa sharing.
- [ ] Token foto 5 menit, terikat `fileId` dan user.
- [ ] `action=foto`: cek token, cek role, balas base64.
- [ ] Hapus: pindah ke folder `Arsip Nota`, kosongkan `nota_file_id`.
- [ ] Pemeriksa harian: pastikan tidak ada file publik di folder nota.

Bukti: admin bisa lihat, crew gagal, token kedaluwarsa gagal, tautan Drive tidak pernah muncul di browser.

## Fase 5 — Frontend dan PWA

Folder: `src`

- [ ] `lib\api.js`: pembungkus fetch, token, deteksi respons non-JSON, retry baca saja.
- [ ] `lib\auth.js`, `lib\mappers.js`, `lib\format.js`, `lib\constants.js`.
- [ ] Hapus `lib\storage.js`, `lib\supabase.js`, `@supabase/supabase-js`, dan IndexedDB foto. Ganti dengan `api.js`.
- [ ] Halaman: Login, Ringkasan, Orkes, Teknis, VL, Nota, Talent, Artis, Sewa, Alat, Log, Pengaturan.
- [ ] Pakai ulang desain dari `src\index.css`, `Calendar.jsx`, `DaftarHari.jsx`, `NotaView.jsx`, `Modal.jsx`.
- [ ] Filter: cari, bulan, tanggal, layanan, reset. Arsip. Muat lebih banyak.
- [ ] WA terfilter, GPS shareloc, autocomplete, cetak nota.
- [ ] PWA: `manifest.json`, ikon 192/512/maskable, service worker, toast versi baru.
- [ ] Service worker: shell saja. API `NetworkOnly`.

Bukti: `npm run lint` dan `npm run build` bersih, Lighthouse mobile ≥ 90.

## Fase 6 — Deploy

- [ ] Cloudflare Pages (alamat gratis `*.pages.dev`): repo `erdiweb/planetproduction`, build `npm run build`, output `dist`.
- [ ] Env `VITE_API_URL` diisi URL `/exec` produksi.
- [ ] Header CSP dan `noindex` di `public\_headers`.
- [ ] Uji dari HP dengan data seluler.

Bukti: login dan simpan berhasil dari dua perangkat berbeda.

## Fase 7 — Data dummy dan staging

- [ ] Spreadsheet staging terpisah dari produksi, dibuat dengan `schema.gs` yang sama.
- [ ] `apps-script\seed.gs` khusus `ENV=dev`: 4 user, 12 alat, 20 talent, 40 orkes (termasuk 3 batal dan 5 multi-hari), 15 VL, 20 rental, 10 kunci tanggal, 5 foto contoh.
- [ ] Sebaran tanggal: 3 bulan ke belakang, 3 bulan ke depan, dan 1 jadwal di Desember tahun lalu untuk uji tahun baru.

Bukti: staging bisa dipakai UAT tanpa menyentuh data asli.

## Fase 8 — UAT dan cutover

- [ ] Uji 4 role × semua menu.
- [ ] Uji bentrok talent, pemain, alat.
- [ ] Uji multi-hari dan jadwal batal.
- [ ] Uji dua tab menyimpan bersamaan.
- [ ] Uji foto privat.
- [ ] Uji nomor tahun baru.
- [ ] Isi data nyata lewat aplikasi (tanpa migrasi). Matikan aplikasi lama setelah tim yakin.
- [ ] Umumkan alamat baru. Pantau satu bulan.

Bukti: seluruh daftar di `RANCANGAN.md` bagian 11 terpenuhi.

## Operasi rutin

| Kegiatan | Waktu | Cara |
|---|---|---|
| Backup spreadsheet | Harian | Trigger `backup.gs`, 30 salinan terakhir |
| Pemeriksa foto publik | Harian | Trigger `health.gs` |
| Pemeriksa data yatim | Mingguan | `health.gs` |
| Ekspor JSON | Bulanan | `backup.gs`, simpan ke repo |
| Arsip tahunan | Januari | Salinan spreadsheet + ekspor JSON |

Target pemulihan: RPO 24 jam, RTO 1 jam. Langkah pemulihan ditulis di `README.md` sebelum cutover.

## Estimasi

| Fase | Hari kerja |
|---|---|
| 0-1 | 1 |
| 2 | 1 |
| 3 | 3 |
| 4 | 1 |
| 5 | 5 |
| 6-7 | 1 |
| 8 | 2 |
| Total | ±14 hari kerja |
