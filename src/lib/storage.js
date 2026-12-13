// Penyimpanan jadwal sewa.
//
// Untuk sekarang data disimpan di browser (localStorage). Di langkah 3
// (login dan online) bagian ini diganti ke database online, tanpa perlu
// mengubah komponen lain, karena semua fungsi sudah async.

const KEY = 'planetproduction.jadwal.v1'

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
  const created = { ...jadwal, id: crypto.randomUUID(), dibuat: now, diubah: now }
  writeAll([...list, created])
  return created
}

export async function deleteJadwal(id) {
  writeAll(readAll().filter((j) => j.id !== id))
}
