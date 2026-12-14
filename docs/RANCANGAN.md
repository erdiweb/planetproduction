# Rancangan Planet Production

Tanggal: 2026-12-14. Status: **rancangan revisi 2, belum dibangun.**

Keputusan erdy 2026-12-14: aplikasi ini **menggantikan** sistem GAS-PLANET, **harus online semua** (tanpa mode offline), dan **tidak ada data lama yang dimigrasi**. Revisi ini menghapus isi rancangan awal yang bertentangan dengan itu.

Semua kode ada di repo `erdiweb/planetproduction`.
Kode GAS-PLANET lama hanya dibaca sebagai acuan aturan bisnis dan tampilan. Tidak diedit, tidak dimigrasi.

## 1. Tujuan

Satu aplikasi online untuk mengelola jadwal orkes, teknis panggung, videotron & lighting, nota, talent/artis, dan sewa alat. Dipakai 2-4 penulis dan 2-5 pembaca. Bisa dipasang sebagai PWA di HP dan laptop. Data selalu online, tidak ada mode offline dan tidak ada file HTML mandiri.

## 2. Ruang lingkup

**Dibangun di versi 1:**

- Login dan hak akses 4 role.
- Jadwal orkes, teknis panggung, videotron & lighting, nota, talent, artis, sewa alat.
- Cek bentrok talent, pemain, dan alat.
- Jadwal lebih dari satu hari.
- Nomor urut per tahun.
- Foto nota privat.
- PWA installable.
- Log aktivitas.

**Belum termasuk versi 1:**

- `.exe` dan `.apk`.
- Mode offline dan antrean simpan offline.
- Sinkron Google Calendar.
- Laporan keuangan dan grafik omzet.
- Master pelanggan dan master harga.

## 3. Path dan perannya

| Path | Peran |
|---|---|
| Repo `erdiweb/planetproduction` | Seluruh kode: frontend React, sumber API Apps Script, dokumen |
| `apps-script\` | Sumber API. Di-deploy dengan salin-tempel file ke editor Apps Script (tanpa clasp, tanpa Node.js) |
| `docs\` | Dua dokumen ini |
| GAS-PLANET lama | Acuan read-only. Tidak dimigrasi |
| Google Sheets | Database, dibuat baru dan bersih |
| Google Drive | Foto nota, privat |

## 4. Arsitektur

```
PWA React (Cloudflare Pages)
        |  POST JSON: {action, token, payload}
        v
Apps Script API (project baru, sumber di apps-script\)
        |
        +--> Google Sheets  : data
        +--> Google Drive   : foto, tanpa link publik
```

- Frontend tidak pernah menyentuh Sheets atau Drive langsung.
- Semua aturan bisnis dan hak akses ditegakkan di API.
- Satu API, satu database, satu sumber kebenaran. HP dan laptop melihat data yang sama.

## 5. Keputusan yang dikunci

| Keputusan | Pilihan | Alasan |
|---|---|---|
| Bentuk aplikasi | PWA, bukan `.exe`/`.apk` | Satu basis kode, update otomatis, tanpa sertifikat dan sideload |
| Database | Google Sheets | Rp0, tidak pernah dijeda, data lama tidak perlu migrasi |
| Foto | Google Drive, privat lewat proxy API | 15GB, hanya admin/editor bisa melihat |
| Frontend hosting | Cloudflare Pages | Statis gratis tanpa batas bandwidth |
| Backend hosting | Apps Script web app | Gratis, tanpa server, tanpa pause |
| Auth | Token sesi di body request | GAS tidak mendukung header preflight |
| UI acuan | Kalender, form, nota, modal dari kode PR 1 (`src/`) | Desain yang sudah ada dipertahankan |
| Nomor | Format per tahun di 7.4. Format PR 1 (`PP/2026/12/0001`) dibuang | Satu format saja |
| Mode offline | Tidak ada | Keputusan erdy. Mode lokal PR 1, Supabase, dan `Planet-Production.html` dihapus |

Catatan: `Planet-Production.html`, `supabase/`, `SETUP-ONLINE.md` (versi Supabase), dan skrip `build:offline` dari PR 1 dihapus dari repo.

## 6. Menu dan halaman

| Menu | Sheet | Aksi |
|---|---|---|
| Ringkasan | beberapa | 7 hari ke depan, jadwal batal, bentrok tertunda |
| Orkes | `jadwal_orkes` | lihat, tambah, edit, batal, hapus, kirim WA |
| Teknis | `jadwal_orkes` | isi pemain, panggung, sound, lighting, pagar, drum, shooting, LED |
| Videotron & Lighting | `jadwal_v_l` | lihat, tambah, edit, batal, hapus, filter layanan |
| Nota | `jadwal_v_l` + `rental_jadwal` | unggah foto, lihat, hapus, cetak |
| Talent | `booking_talent` | tambah/hapus talent per gig, kunci tanggal |
| Artis | `booking_talent` | rekap jadwal per orang |
| Sewa | `rental_jadwal` | kalender, item sewa, total, nomor nota |
| Alat | `alat` | master alat dan jumlah stok |
| Log | `activity_logs` | admin saja |
| Pengaturan | `users`, `app_config` | admin saja |

## 7. Aturan bisnis

### 7.1 Status jadwal

Nilai: `rencana`, `fix`, `batal`.

| Status | Memblokir tanggal? | Tampil di daftar aktif? |
|---|---|---|
| `rencana` | Ya | Ya, dengan penanda |
| `fix` | Ya | Ya |
| `batal` | **Tidak** | Tidak, hanya di arsip |

Admin boleh menimpa bentrok dengan alasan tertulis. Alasan masuk `activity_logs`.

### 7.2 Jadwal lebih dari satu hari

Setiap jadwal punya `tanggal_mulai` dan `tanggal_selesai`. Satu hari = keduanya sama. Tidak ada kolom `tanggal` lama.

### 7.3 Bentrok

Bentrok dihitung dengan rentang tanggal, bukan satu tanggal.

Dua jadwal bentrok bila:

1. Rentang tanggalnya beririsan, **dan**
2. Waktunya sama (`siang`, `malam`, `seharian`), atau salah satunya `seharian`.

Jenis bentrok yang dicek, semuanya:

| Jenis | Kunci | Pesan |
|---|---|---|
| Talent | nama talent sama | sebut acara dan ID lawan |
| Pemain | nama pemain sama | sebut acara dan ID lawan |
| Alat | alat sama, jumlah melebihi stok pada rentang itu | sebut sisa stok |

Jadwal `batal` tidak pernah ikut dihitung.

Alat: bila `jumlah_stok` kosong, alat dianggap hanya bisa dipakai satu acara pada satu waktu.
Bila stok diisi, jumlah terpakai dijumlahkan pada rentang yang beririsan dan dibandingkan dengan stok.

### 7.4 Penomoran

Reset setiap tahun. Format:

| Jenis | Format | Contoh |
|---|---|---|
| Orkes | `PLANET-<tahun>-<urut>` | `PLANET-2026-0001` |
| Videotron & Lighting | `VL-<tahun>-<urut>` | `VL-2026-0001` |
| Booking talent | `BOOK-<tahun>-<urut>` | `BOOK-2026-0001` |
| Sewa | `RP/<tahun>/<urut>` | `RP/2026/0001` |

- Nomor diambil dari sheet `counters`, di dalam `LockService`. Bukan hasil memindai seluruh sheet.
- Tahun baru: counter mulai dari 1 lagi. Data tahun lama tetap di sheet, tidak dihapus.
- Nomor yang sudah dipakai tidak dipakai ulang, walau jadwalnya dihapus.

### 7.5 Arsip tahunan dan backup

- Setiap awal tahun, salinan spreadsheet dibuat ke folder Drive `Planet Backup`, nama `Planet-<tahun-lalu>`.
- Ekspor JSON bulanan dan tahunan ke folder Drive `Planet Backup` (Apps Script tidak bisa menulis ke repo). Simpan ke repo `backups/<tahun>.json` secara manual bila perlu.
- Backup harian: salinan spreadsheet, simpan 30 salinan terakhir.
- Foto tetap di Drive. File nota tidak dihapus permanen, dipindah ke folder `Arsip Nota`.

### 7.6 Hapus data

Tidak ada tempat sampah 30 hari.

- Hapus = hapus permanen.
- Sebelum menghapus, dialog menyebut semua data terkait: jumlah booking talent, jumlah VL, jumlah nota.
- Sebelum baris dihapus, seluruh isinya disalin ke sheet `arsip_hapus` sebagai JSON. Ini jalur pemulihan manual, bukan fitur undo.
- Hapus orkes ikut menghapus booking dan VL yang terkait.

### 7.7 Foto nota

- Disimpan di Drive tanpa `ANYONE_WITH_LINK`.
- Browser mengompres jadi dua versi: thumbnail 400px dan penuh 1600px.
- Unggah mengirim base64 ke API.
- API membalas `fileId` dan token foto berlaku 5 menit.
- Melihat foto memakai `action=foto` dengan token itu. API memeriksa sesi dan role.
- Hanya role dengan hak baca menu Nota (admin, editor_orkes, editor_vl) yang boleh membuka. Unggah dan hapus foto VL butuh hak tulis Nota; untuk foto Sewa butuh hak tulis Sewa. Crew ditolak.
- Maksimal 5 foto per nota, unggah satu foto per panggilan supaya muat batas payload Apps Script. Hasil kompresi sekitar 300-600 KB.
- Metadata EXIF dibuang. Hanya JPEG, PNG, WebP. SVG ditolak.

## 8. Data

Semua sheet dibuat baru oleh `schema.gs` (idempoten). Tidak ada migrasi.

| Sheet | Isi |
|---|---|
| `users` | akun, role, salt, hash password, status, must_change_password |
| `sessions` | hash token sesi, user, kedaluwarsa |
| `counters` | nomor urut per jenis dan tahun |
| `app_config` | setelan dan versi skema |
| `alat` | master alat, kategori, stok |
| `jadwal_orkes` | jadwal orkes + kolom teknis |
| `jadwal_v_l` | order videotron & lighting + `nota_file_id` |
| `booking_talent` | booking MC/artis, kunci tanggal |
| `rental_jadwal` | sewa alat: penyewa, item (JSON), total, foto nota |
| `activity_logs` | audit, ada `request_id` |
| `arsip_hapus` | salinan JSON baris yang dihapus |

Kolom bersama di semua sheet jadwal: `id`, `nomor`, `tanggal_mulai`, `tanggal_selesai`, `status`, `versi`, `dibuat`, `diubah`, `diubah_oleh`.

Aturan kolom:

- API membaca header secara dinamis, tidak memakai indeks tetap. Kolom baru di masa depan ditambah di ujung kanan.
- Tanggal disimpan sebagai teks `YYYY-MM-DD`.
- Uang disimpan sebagai bilangan bulat rupiah.
- Item sewa disimpan sebagai JSON di satu sel, maksimal 20 item. Tiap item menunjuk `alat_id` (dari sheet `alat`) atau nama bebas. Hanya item dengan `alat_id` ikut cek stok.
- Master `alat` diisi lewat menu Alat sebelum dipakai. Kategori PR 1 (lighting, sound, videotron, rigging, shooting) menjadi kolom `kategori` di `alat`.

## 9. Hak akses

| Menu | Admin | Editor Orkes | Editor VL | Crew |
|---|---|---|---|---|
| Orkes | tulis | tulis | baca | baca |
| Teknis | tulis | tulis | baca | baca |
| Videotron & Lighting | tulis | baca | tulis | baca |
| Nota | tulis | baca | tulis | tidak |
| Talent | tulis | tulis | baca | tidak |
| Artis | tulis | tulis | baca | tidak |
| Sewa | tulis | tulis | baca | baca |
| Alat | tulis | tulis | baca | baca |
| Log dan Pengaturan | tulis | tidak | tidak | tidak |

Role bersifat umum, bukan nama orang: `admin`, `editor_orkes`, `editor_vl`, `crew`. Role diberikan per akun di menu Pengaturan, jadi orang bisa ditambah tanpa mengubah kode. Awalnya: Aan = editor_orkes, Erdy = editor_vl.

Aturan ini ditegakkan di API. Menyembunyikan tombol di UI hanya tambahan.

## 10. Batasan yang diterima

| Batas | Nilai |
|---|---|
| Latency aksi | 0,5-1,5 detik |
| Latency foto pertama | 1-2 detik |
| Runtime script | 6 menit per panggilan |
| Eksekusi simultan | 30 |
| Sel per spreadsheet | 10 juta |
| Drive | 15GB dibagi Gmail dan Photos |
| Dua orang simpan serentak | satu bisa gagal, pesan jelas |
| Jeda layanan | tidak ada |

Token sesi disimpan di `localStorage` dan dikirim di body setiap request. Cukup untuk tim kecil. Logout menghapus token. Tidak boleh ada skrip pihak ketiga (CSP di Fase 6).

Risiko utama: Sheets tidak punya foreign key dan transaksi. Mitigasi: semua tulis lewat API, ID dari server, cascade eksplisit, skrip pemeriksa data yatim mingguan, dan backup harian.

## 11. Definisi selesai

- Login 4 role berjalan, aksi terlarang ditolak server.
- Semua menu berfungsi dan memakai data sheet asli.
- Bentrok talent, pemain, dan alat menolak simpan dengan pesan yang menyebut lawan bentrok.
- Jadwal multi-hari tampil dan terhitung benar.
- Nomor urut per tahun tidak pernah ganda.
- Foto hanya bisa dibuka admin/editor. Crew gagal membuka.
- PWA bisa di-install di HP dan laptop.
- Backup harian dan arsip tahunan berjalan.
- Kode GAS-PLANET lama tidak berubah satu baris pun.
- Tidak ada kode Supabase, mode lokal, atau `fetch` di komponen. Semua lewat `src/lib/api.js`.

## 12. Asumsi yang dipakai saat membangun (bisa diubah)

- Format nomor memakai bagian 7.4. Format PR 1 tidak dipakai lagi.
- Field teknis orkes: panggung, sound, lighting, pagar, drum, shooting, LED (teks bebas). Bila Lighting atau LED diisi, order VL terkait dibuat atau diperbarui otomatis.
- Header nota otomatis hanya nama "Planet Production". Alamat, telepon, dan logo menyusul.
- Jadwal orkes yang digeser tanggalnya ikut menggeser VL dan booking talent terkait (dan dicek bentrok). Orkes dibatalkan → VL dan talent terkait ikut batal.
- Cek stok alat menjumlahkan semua pemakaian yang beririsan dengan rentang jadwal (cara di 7.3). Ini bisa sedikit lebih ketat dari kenyataan bila dua pemakai lain tidak saling beririsan.
- Waktu default: orkes, VL, talent `malam`; sewa `seharian`.
- Hapus alat yang masih tercatat di jadwal tidak menghapus, hanya menonaktifkan.
