export function totalHarga(jadwal) {
  return (jadwal.items ?? []).reduce(
    (sum, it) => sum + (Number(it.jumlah) || 0) * (Number(it.harga) || 0),
    0,
  )
}

export function kategoriDipakai(jadwal) {
  return [...new Set((jadwal.items ?? []).map((it) => it.kategori))]
}

// Apakah jadwal aktif pada tanggal iso (string 'YYYY-MM-DD' bisa dibandingkan langsung).
export function aktifPada(jadwal, iso) {
  return jadwal.mulai <= iso && iso <= jadwal.selesai
}

export function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n)
}
