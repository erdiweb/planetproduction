import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createShim, loadGas, memDb, memFiles } from '../src/mock/gasShim.js'

const DIR = new URL('../apps-script/', import.meta.url).pathname

export function buatEnv({ seed = true, waktu = '2026-12-14T03:00:00Z' } = {}) {
  let now = new Date(waktu)
  const clock = () => now
  const props = { PEPPER: 'pepper-uji', ENV: 'dev' }
  const shim = createShim({ props, clock })
  const src = readdirSync(DIR).filter((f) => f.endsWith('.gs')).sort().map((f) => readFileSync(join(DIR, f), 'utf8'))
  const gas = loadGas(src, shim)
  const db = memDb()
  const files = memFiles()
  gas.setBackends_(db, files, clock)
  gas.siapkanSkema()
  if (seed) gas.seedDev()
  const tokens = {}
  const env = {
    gas, db, files, props,
    maju(jam) {
      now = new Date(now.getTime() + jam * 3600 * 1000)
    },
    setWaktu(iso) {
      now = new Date(iso)
    },
    call(token, action, payload = {}, request_id) {
      return JSON.parse(JSON.stringify(gas.handle({ action, token, payload, request_id })))
    },
    login(u, password = 'planet123') {
      const r = env.call(null, 'login', { username: u, password })
      if (!r.ok) throw new Error(`login ${u}: ${r.error.message}`)
      tokens[u] = r.data.token
      return r.data.token
    },
    as(u) {
      const t = tokens[u] ?? env.login(u)
      return (action, payload, rid) => env.call(t, action, payload, rid)
    },
  }
  return env
}

export function ok(r) {
  if (!r.ok) throw new Error(`Diharapkan ok, dapat ${r.error.code}: ${r.error.message}`)
  return r.data
}

export function gagal(r, code) {
  if (r.ok) throw new Error(`Diharapkan gagal ${code}, ternyata ok`)
  if (code && r.error.code !== code) throw new Error(`Diharapkan ${code}, dapat ${r.error.code}: ${r.error.message}`)
  return r.error
}
