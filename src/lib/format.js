import { parseISODate } from './dates'

export function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0)
}

export function formatTanggal(iso) {
  if (!iso) return ''
  return parseISODate(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatTanggalPendek(iso) {
  if (!iso) return ''
  return parseISODate(iso).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatRentang(mulai, selesai) {
  return !selesai || mulai === selesai ? formatTanggal(mulai) : `${formatTanggal(mulai)} – ${formatTanggal(selesai)}`
}

// 0812... -> 62812... untuk tautan wa.me
export function nomorWa(no) {
  const d = String(no || '').replace(/\D/g, '')
  if (!d) return ''
  return d.startsWith('0') ? '62' + d.slice(1) : d
}

export function linkWa(teks, no) {
  return `https://wa.me/${nomorWa(no)}?text=${encodeURIComponent(teks)}`
}

export function linkPeta(lokasi) {
  if (/^https?:\/\//.test(lokasi)) return lokasi
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`
}
