// Foto nota disimpan di IndexedDB browser (muat jauh lebih banyak daripada
// localStorage). Di langkah 3 bagian ini diganti ke penyimpanan online.

const DB_NAME = 'planetproduction'
const STORE = 'foto'

let dbPromise
function db() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

async function tx(mode, fn) {
  const d = await db()
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    t.oncomplete = () => resolve(req?.result)
    t.onerror = () => reject(t.error)
  })
}

export const getFoto = (id) => tx('readonly', (s) => s.get(id))
export const putFoto = (id, dataUrl) => tx('readwrite', (s) => s.put(dataUrl, id))
export const deleteFoto = (id) => tx('readwrite', (s) => s.delete(id))

// Perkecil foto (maks. 1600 px sisi terpanjang, JPEG) supaya hemat tempat.
export async function kompresFoto(file, maks = 1600, kualitas = 0.8) {
  const bitmap = await createImageBitmap(file)
  const skala = Math.min(1, maks / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * skala)
  canvas.height = Math.round(bitmap.height * skala)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  return canvas.toDataURL('image/jpeg', kualitas)
}
