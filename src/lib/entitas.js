// Definisi form dan daftar untuk tiap jenis jadwal. Server tetap menjadi
// penentu akhir; ini hanya untuk tampilan.

export const ENTITAS = {
  orkes: {
    label: 'Orkes',
    menu: 'orkes',
    judul: 'acara',
    fields: [
      { n: 'acara', l: 'Nama acara', req: true },
      { n: 'klien', l: 'Klien', saran: 'klien' },
      { n: 'lokasi', l: 'Lokasi', saran: 'lokasi', t: 'lokasi' },
      { n: 'kontak', l: 'Kontak (WA)', t: 'tel' },
      { n: 'pemain', l: 'Pemain', t: 'tags', saran: 'pemain' },
      { n: 'alat', l: 'Alat dipakai', t: 'alat' },
      { n: 'catatan', l: 'Catatan', t: 'area' },
    ],
    defWaktu: 'malam',
  },
  vl: {
    label: 'Videotron & Lighting',
    menu: 'vl',
    judul: 'acara',
    fields: [
      { n: 'acara', l: 'Nama acara', req: true },
      { n: 'klien', l: 'Klien', saran: 'klien' },
      { n: 'lokasi', l: 'Lokasi', saran: 'lokasi', t: 'lokasi' },
      { n: 'kontak', l: 'Kontak (WA)', t: 'tel' },
      { n: 'layanan', l: 'Layanan', t: 'select', opsi: [['lighting', 'Lighting'], ['videotron', 'Videotron'], ['keduanya', 'Lighting + Videotron']] },
      { n: 'harga', l: 'Harga (Rp)', t: 'int' },
      { n: 'alat', l: 'Alat dipakai', t: 'alat' },
      { n: 'catatan', l: 'Catatan', t: 'area' },
    ],
    foto: 'nota',
    defWaktu: 'malam',
  },
  talent: {
    label: 'Booking talent',
    menu: 'talent',
    judul: 'nama_talent',
    fields: [
      { n: 'nama_talent', l: 'Nama talent', req: true, saran: 'talent' },
      { n: 'peran', l: 'Peran', t: 'select', opsi: [['MC', 'MC'], ['Artis', 'Artis'], ['Lainnya', 'Lainnya']] },
      { n: 'orkes_id', l: 'Untuk acara orkes', t: 'orkes' },
      { n: 'fee', l: 'Fee (Rp)', t: 'int' },
      { n: 'kunci', l: 'Kunci tanggal (tahan tanggal tanpa acara)', t: 'cek' },
      { n: 'catatan', l: 'Catatan', t: 'area' },
    ],
    defWaktu: 'malam',
  },
  rental: {
    label: 'Sewa',
    menu: 'sewa',
    judul: 'penyewa',
    fields: [
      { n: 'penyewa', l: 'Nama penyewa / acara', req: true, saran: 'penyewa' },
      { n: 'telepon', l: 'No. telepon (WA)', t: 'tel' },
      { n: 'lokasi', l: 'Lokasi', saran: 'lokasi', t: 'lokasi' },
      { n: 'items', l: 'Item sewa', t: 'items' },
      { n: 'catatan', l: 'Catatan', t: 'area' },
    ],
    foto: 'sewa',
    defWaktu: 'seharian',
  },
}

export const TEKNIS = [
  ['panggung', 'Panggung'],
  ['sound', 'Sound'],
  ['lighting', 'Lighting'],
  ['pagar', 'Pagar'],
  ['drum', 'Drum'],
  ['shooting', 'Shooting'],
  ['led', 'LED / Videotron'],
]

export function judulRow(jenis, row) {
  return row[ENTITAS[jenis].judul] || '(tanpa nama)'
}

export function barisKosong(jenis, tanggal) {
  const e = ENTITAS[jenis]
  const r = { tanggal_mulai: tanggal, tanggal_selesai: tanggal, waktu: e.defWaktu, status: 'rencana' }
  for (const f of e.fields) {
    r[f.n] = f.t === 'tags' || f.t === 'alat' || f.t === 'items' ? [] : f.t === 'int' ? '' : f.t === 'select' ? f.opsi[0][0] : f.t === 'cek' ? '0' : ''
  }
  if (jenis === 'vl') r.layanan = 'keduanya'
  if (jenis === 'talent') r.peran = 'Artis'
  if (jenis === 'rental') r.items = [{ alat_id: '', kategori: 'lighting', keterangan: '', jumlah: 1, harga: '' }]
  return r
}

export function totalItems(items) {
  return (items ?? []).reduce((s, it) => s + (Number(it.jumlah) || 0) * (Number(it.harga) || 0), 0)
}
