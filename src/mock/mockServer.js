// Server tiruan untuk `npm run dev` tanpa VITE_API_URL.
// Menjalankan kode apps-script/*.gs yang sama persis dengan yang dipasang di Google,
// dengan Sheets dan Drive tiruan yang disimpan di localStorage browser ini.
// Hanya dimuat saat pengembangan; tidak ikut ke build produksi.

import { createShim, loadGas, memDb, memFiles } from './gasShim.js'

const sumber = import.meta.glob('../../apps-script/*.gs', { query: '?raw', import: 'default', eager: true })
const KEY = 'planetproduction.mock.v1'

let gas
let db
let files

function simpan() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ db: db.snapshot(), files: files.snapshot() }))
  } catch {
    // penuh; abaikan, data tetap ada sampai halaman dimuat ulang
  }
}

function siapkan() {
  if (gas) return
  const shim = createShim({ props: { PEPPER: 'pepper-dev', ENV: 'dev' } })
  gas = loadGas(Object.keys(sumber).sort().map((k) => sumber[k]), shim)
  let snap = null
  try {
    snap = JSON.parse(localStorage.getItem(KEY))
  } catch {
    snap = null
  }
  db = memDb(snap?.db)
  files = memFiles(snap?.files)
  gas.setBackends_(db, files)
  gas.siapkanSkema()
  if (!db.all('users').length) gas.seedDev()
  simpan()
}

export function resetMock() {
  localStorage.removeItem(KEY)
  gas = null
}

export async function kirim(body) {
  siapkan()
  await new Promise((r) => setTimeout(r, 120))
  const res = gas.handle(JSON.parse(JSON.stringify(body)))
  simpan()
  return JSON.parse(JSON.stringify(res))
}
