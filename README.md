# Planet Production

Aplikasi web untuk mengelola jadwal penyewaan Planet Production: lighting, sound, videotron, rigging, dan shooting.

## Status

- [x] Langkah 1: kalender bulanan dan input jadwal sewa
- [x] Langkah 2: nota (foto atau dibuat otomatis)
- [ ] Langkah 3: login dan online

Saat ini data jadwal dan foto nota masih tersimpan di browser masing-masing (localStorage dan IndexedDB). Data baru bisa dipakai bersama tim setelah langkah 3.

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
