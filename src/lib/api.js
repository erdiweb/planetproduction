// Satu-satunya pintu ke server. Komponen tidak memanggil fetch sendiri.
//
// Produksi: POST teks JSON ke URL web app Apps Script (VITE_API_URL). Tanpa header
// khusus supaya browser tidak mengirim preflight CORS yang tidak didukung Apps Script.
// Pengembangan tanpa VITE_API_URL: server tiruan di src/mock (kode Apps Script yang sama).

const API_URL = import.meta.env.VITE_API_URL || ''
export const modeUji = !API_URL && import.meta.env.DEV

const KEY_TOKEN = 'planetproduction.token'

export class ApiError extends Error {
  constructor(code, message, detail) {
    super(message)
    this.code = code
    this.detail = detail
  }
}

export const getToken = () => localStorage.getItem(KEY_TOKEN)
export const setToken = (t) => (t ? localStorage.setItem(KEY_TOKEN, t) : localStorage.removeItem(KEY_TOKEN))

const TULIS = /\.(save|status|delete|upload)$|^auth\.gantiPassword$|^user\.(save|resetPassword)$/

async function kirim(body) {
  if (!API_URL) {
    if (import.meta.env.DEV) {
      const m = await import('../mock/mockServer.js')
      return m.kirim(body)
    }
    throw new ApiError('KONFIG', 'Alamat API belum diatur. Isi VITE_API_URL saat build.')
  }
  let res
  try {
    res = await fetch(API_URL, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
  } catch {
    throw new ApiError('JARINGAN', 'Tidak bisa terhubung ke server. Periksa internet Anda.')
  }
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError('JARINGAN', 'Server membalas bukan data (mungkin sedang gangguan atau alamat API salah).')
  }
}

const pendengarSesi = new Set()
export const onSesiHabis = (fn) => {
  pendengarSesi.add(fn)
  return () => pendengarSesi.delete(fn)
}

export async function api(action, payload = {}) {
  const tulis = TULIS.test(action)
  const body = { action, token: getToken(), payload }
  if (tulis) body.request_id = crypto.randomUUID()
  let hasil
  for (let coba = 0; ; coba++) {
    try {
      hasil = await kirim(body)
      break
    } catch (err) {
      // Hanya baca yang diulang. Tulis tidak, supaya tidak tersimpan dua kali.
      if (tulis || err.code !== 'JARINGAN' || coba >= 2) throw err
      await new Promise((r) => setTimeout(r, 600 * (coba + 1)))
    }
  }
  if (!hasil.ok) {
    const e = hasil.error || {}
    if (e.code === 'SESI') {
      setToken(null)
      pendengarSesi.forEach((fn) => fn(e.message))
    }
    throw new ApiError(e.code || 'SERVER', e.message || 'Terjadi kesalahan.', e.detail)
  }
  return hasil.data
}
