// Penyimpanan jadwal sewa.
//
// Untuk sekarang data disimpan di browser (localStorage). Di langkah 3
// (login dan online) bagian ini diganti ke database online, tanpa perlu
// mengubah komponen lain, karena semua fungsi sudah async.

import { deleteFoto } from './foto'

const KEY = 'planetproduction.jadwal.v1'
const KEY_NOMOR = 'planetproduction.nomorNota'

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

export async function listJadwal() {
  return readAll()
}

export async function saveJadwal(jadwal) {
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
}

export async function deleteJadwal(id) {
  const list = readAll()
  const jadwal = list.find((j) => j.id === id)
  writeAll(list.filter((j) => j.id !== id))
  await Promise.all((jadwal?.fotoNota ?? []).map(deleteFoto))
}
