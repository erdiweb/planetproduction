// Penyimpanan jadwal sewa.
//
// Mode online (Supabase diatur): tabel `jadwal` di database online.
// Mode lokal: localStorage di browser ini.
// Komponen lain hanya memakai fungsi di bawah, jadi tidak peduli modenya.

import { deleteFoto } from './foto'
import { online, supabase } from './supabase'

const KEY = 'planetproduction.jadwal.v1'
const KEY_NOMOR = 'planetproduction.nomorNota'

// ---- Mode lokal ----

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

function writeAll(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

// Nomor nota berurutan, contoh: PP/2026/12/0001
function nomorBaru() {
  const seq = Number(localStorage.getItem(KEY_NOMOR) ?? 0) + 1
  localStorage.setItem(KEY_NOMOR, String(seq))
  const d = new Date()
  return `PP/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(seq).padStart(4, '0')}`
}

const lokal = {
  async list() {
    return readAll()
  },
  async save(jadwal) {
    const list = readAll()
    const now = new Date().toISOString()
    if (jadwal.id) {
      const updated = { ...jadwal, diubah: now }
      writeAll(list.map((j) => (j.id === jadwal.id ? updated : j)))
      return updated
    }
    const created = { ...jadwal, id: crypto.randomUUID(), nomorNota: nomorBaru(), dibuat: now, diubah: now }
    writeAll([...list, created])
    return created
  },
  async remove(id) {
    const list = readAll()
    writeAll(list.filter((j) => j.id !== id))
    return list.find((j) => j.id === id)
  },
}

// ---- Mode online (Supabase) ----

const dariDb = (r) => ({
  id: r.id,
  nomorNota: r.nomor_nota,
  penyewa: r.penyewa,
  telepon: r.telepon ?? '',
  lokasi: r.lokasi ?? '',
  mulai: r.mulai,
  selesai: r.selesai,
  items: r.items ?? [],
  catatan: r.catatan ?? '',
  fotoNota: r.foto_nota ?? [],
  dibuat: r.dibuat,
  diubah: r.diubah,
})

const keDb = (j) => ({
  penyewa: j.penyewa,
  telepon: j.telepon || null,
  lokasi: j.lokasi || null,
  mulai: j.mulai,
  selesai: j.selesai,
  items: j.items ?? [],
  catatan: j.catatan || null,
  foto_nota: j.fotoNota ?? [],
})

function cek({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

const remote = {
  async list() {
    return cek(await supabase.from('jadwal').select('*').order('mulai')).map(dariDb)
  },
  async save(jadwal) {
    const q = jadwal.id
      ? supabase.from('jadwal').update(keDb(jadwal)).eq('id', jadwal.id)
      : supabase.from('jadwal').insert(keDb(jadwal))
    return dariDb(cek(await q.select().single()))
  },
  async remove(id) {
    return cek(await supabase.from('jadwal').delete().eq('id', id).select()).map(dariDb)[0]
  },
}

const db = online ? remote : lokal

export const listJadwal = () => db.list()
export const saveJadwal = (jadwal) => db.save(jadwal)

export async function deleteJadwal(id) {
  const jadwal = await db.remove(id)
  await Promise.all((jadwal?.fotoNota ?? []).map(deleteFoto))
}
