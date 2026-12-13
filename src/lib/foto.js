// Foto nota.
//
// Mode online: Supabase Storage (bucket `nota`, privat, hanya untuk tim yang login).
// Mode lokal: IndexedDB browser (muat jauh lebih banyak daripada localStorage).
//
// Foto selalu dikenali lewat id-nya. getFoto mengembalikan URL yang bisa
// langsung dipakai di <img>.

import { BUCKET_NOTA, online, supabase } from './supabase'

// ---- Mode lokal (IndexedDB) ----

const DB_NAME = 'planetproduction'
const STORE = 'foto'

let dbPromise
function idb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

async function tx(mode, fn) {
  const d = await idb()
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    t.oncomplete = () => resolve(req?.result)
    t.onerror = () => reject(t.error)
  })
}

const lokal = {
  get: (id) => tx('readonly', (s) => s.get(id)),
  put: (id, dataUrl) => tx('readwrite', (s) => s.put(dataUrl, id)),
  remove: (id) => tx('readwrite', (s) => s.delete(id)),
}

// ---- Mode online (Supabase Storage) ----

const path = (id) => `${id}.jpg`

const remote = {
  async get(id) {
    const { data, error } = await supabase.storage.from(BUCKET_NOTA).createSignedUrl(path(id), 60 * 60)
    return error ? null : data.signedUrl
  },
  async put(id, dataUrl) {
    const blob = await (await fetch(dataUrl)).blob()
    const { error } = await supabase.storage
      .from(BUCKET_NOTA)
      .upload(path(id), blob, { contentType: 'image/jpeg', upsert: true })
    if (error) throw new Error(error.message)
  },
  async remove(id) {
    await supabase.storage.from(BUCKET_NOTA).remove([path(id)])
  },
}

const store = online ? remote : lokal

export const getFoto = (id) => store.get(id)
export const putFoto = (id, dataUrl) => store.put(id, dataUrl)
export const deleteFoto = (id) => store.remove(id)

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
