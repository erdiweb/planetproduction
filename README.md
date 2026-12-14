# Planet Production

Aplikasi jadwal online untuk Planet Production: orkes, teknis panggung, videotron & lighting,
nota, booking talent, rekap artis, sewa alat, dan master alat. Bisa di-install sebagai PWA di HP
dan laptop. Semua gratis: Cloudflare Pages + Google Apps Script + Google Sheets/Drive.

- Rancangan: [docs/RANCANGAN.md](docs/RANCANGAN.md)
- Rencana kerja: [docs/RENCANA-KERJA.md](docs/RENCANA-KERJA.md)
- **Panduan pasang online: [docs/PANDUAN-SETUP.md](docs/PANDUAN-SETUP.md)**

## Struktur

| Folder | Isi |
|---|---|
| `apps-script/` | Kode server (API). Ditempel ke editor Apps Script, tanpa clasp |
| `src/` | Aplikasi React (PWA) |
| `src/lib/api.js` | Satu-satunya pintu ke server |
| `src/mock/` | Server tiruan untuk pengembangan dan uji (tidak ikut build produksi) |
| `test/` | Uji otomatis kode server (`npm test`) |
| `public/` | Manifest PWA, ikon, `_headers` Cloudflare (CSP, noindex) |

## Perintah

```
npm install
npm run dev     # server tiruan lokal, akun admin/aan/erdy/crew, password planet123
npm test        # uji kode Apps Script di Node
npm run lint
npm run build   # butuh VITE_API_URL untuk produksi
```

## Arsitektur singkat

PWA mengirim `POST` teks JSON `{action, token, payload, request_id}` ke URL `/exec` Apps Script.
API selalu membalas HTTP 200 `{ok, data}` atau `{ok:false, error:{code, message, detail}}`.
Semua aturan (4 role, bentrok talent/pemain/alat, nomor per tahun, anti timpa versi, arsip hapus,
foto privat dengan token 5 menit) ditegakkan di server.
