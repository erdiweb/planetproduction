export const KATEGORI = [
  { id: 'lighting', label: 'Lighting', warna: '#e0a100' },
  { id: 'sound', label: 'Sound', warna: '#2f7de1' },
  { id: 'videotron', label: 'Videotron', warna: '#8e44c9' },
  { id: 'rigging', label: 'Rigging', warna: '#d9534f' },
  { id: 'shooting', label: 'Shooting', warna: '#1f9d6b' },
  { id: 'lainnya', label: 'Lainnya', warna: '#7a8494' },
]

export const KATEGORI_BY_ID = Object.fromEntries(KATEGORI.map((k) => [k.id, k]))

// Warna jenis jadwal di kalender.
export const JENIS = {
  orkes: { label: 'Orkes', warna: '#1f4fd1' },
  vl: { label: 'Videotron & Lighting', warna: '#8e44c9' },
  talent: { label: 'Talent', warna: '#1f9d6b' },
  rental: { label: 'Sewa', warna: '#e0a100' },
}

export const STATUS = [
  { id: 'rencana', label: 'Rencana' },
  { id: 'fix', label: 'Fix' },
  { id: 'batal', label: 'Batal' },
]

export const WAKTU = [
  { id: 'siang', label: 'Siang' },
  { id: 'malam', label: 'Malam' },
  { id: 'seharian', label: 'Seharian' },
]

export const ROLE_LABEL = {
  admin: 'Admin',
  editor_orkes: 'Editor Orkes',
  editor_vl: 'Editor VL',
  crew: 'Crew',
}

// Urutan menu. `hak` = kunci hak akses dari server.
export const MENU = [
  { id: 'ringkasan', label: 'Ringkasan', hak: 'ringkasan' },
  { id: 'kalender', label: 'Kalender', hak: 'ringkasan' },
  { id: 'orkes', label: 'Orkes', hak: 'orkes' },
  { id: 'teknis', label: 'Teknis', hak: 'teknis' },
  { id: 'vl', label: 'Videotron & Lighting', hak: 'vl' },
  { id: 'nota', label: 'Nota', hak: 'nota' },
  { id: 'talent', label: 'Talent', hak: 'talent' },
  { id: 'artis', label: 'Artis', hak: 'artis' },
  { id: 'rental', label: 'Sewa', hak: 'sewa' },
  { id: 'alat', label: 'Alat', hak: 'alat' },
  { id: 'log', label: 'Log', hak: 'log' },
  { id: 'pengaturan', label: 'Pengaturan', hak: 'pengaturan' },
]

export const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

// Minggu dimulai hari Senin
export const NAMA_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
