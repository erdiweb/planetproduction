export const KATEGORI = [
  { id: 'lighting', label: 'Lighting', warna: '#e0a100' },
  { id: 'sound', label: 'Sound', warna: '#2f7de1' },
  { id: 'videotron', label: 'Videotron', warna: '#8e44c9' },
  { id: 'rigging', label: 'Rigging', warna: '#d9534f' },
  { id: 'shooting', label: 'Shooting', warna: '#1f9d6b' },
]

export const KATEGORI_BY_ID = Object.fromEntries(KATEGORI.map((k) => [k.id, k]))

export const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

// Minggu dimulai hari Senin
export const NAMA_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
