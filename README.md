# Planet Production

Aplikasi web untuk mengelola jadwal penyewaan Planet Production: lighting, sound, videotron, rigging, dan shooting.

## Status

- [x] Langkah 1: kalender bulanan dan input jadwal sewa
- [x] Langkah 2: nota (foto atau dibuat otomatis)
- [x] Langkah 3: login dan online (lihat [SETUP-ONLINE.md](SETUP-ONLINE.md) untuk memasangnya)

Aplikasi punya dua mode:

- **Online** (Supabase diatur): wajib login, data dan foto nota tersimpan online dan sama untuk seluruh tim. Cara memasangnya ada di [SETUP-ONLINE.md](SETUP-ONLINE.md).
- **Lokal** (tanpa pengaturan): tanpa login, data hanya tersimpan di browser yang dipakai. Cocok untuk mencoba.

## Versi offline tanpa Node.js

File [`Planet-Production.html`](Planet-Production.html) di repo ini adalah aplikasinya dalam satu file. File itu bisa disalin ke komputer mana saja dan dibuka dengan dobel-klik di Chrome atau Edge, tanpa Node.js dan tanpa internet. Versi ini selalu mode lokal: data tersimpan di browser komputer itu.

Setelah mengubah kode, buat ulang file itu dengan `npm run build:offline`.

## Menjalankan di komputer

Butuh [Node.js](https://nodejs.org) versi 20 atau lebih baru.

```bash
npm install
npm run dev
```

Lalu buka alamat yang muncul (biasanya http://localhost:5173).

## Cara pakai

- Klik kotak tanggal untuk menambah jadwal di tanggal itu, atau tombol **+ Jadwal baru**.
- Isi nama penyewa, tanggal mulai dan selesai, lalu item sewa (kategori, keterangan, jumlah, harga). Total dihitung otomatis.
- Klik jadwal di kalender untuk mengedit atau menghapus.
- Warna titik menunjukkan kategori item yang disewa.
- Di bagian **Nota** pada form: **Tambah foto nota** untuk mengunggah foto (kamera HP atau galeri, otomatis diperkecil), atau **Buat nota otomatis** untuk nota dengan nomor berurutan (contoh `PP/2026/12/0001`) yang bisa dicetak atau disimpan sebagai PDF.
