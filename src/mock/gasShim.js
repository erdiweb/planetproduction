// Tiruan layanan Google Apps Script supaya kode di apps-script/ bisa dijalankan
// apa adanya di Node (uji otomatis) dan di browser (mode pengembangan).
// Bukan bagian aplikasi produksi.

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

function sha256(bytes) {
  const len = bytes.length
  const total = Math.ceil((len + 9) / 64) * 64
  const m = new Uint8Array(total)
  m.set(bytes)
  m[len] = 0x80
  const bits = len * 8
  const dv = new DataView(m.buffer)
  dv.setUint32(total - 8, Math.floor(bits / 2 ** 32))
  dv.setUint32(total - 4, bits >>> 0)
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19])
  const w = new Uint32Array(64)
  const rotr = (x, n) => (x >>> n) | (x << (32 - n))
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const t1 = (hh + S1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) >>> 0
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh
  }
  const out = new Uint8Array(32)
  const odv = new DataView(out.buffer)
  h.forEach((v, i) => odv.setUint32(i * 4, v))
  return out
}

function hmacSha256(key, msg) {
  let k = key.length > 64 ? sha256(key) : key
  const kb = new Uint8Array(64)
  kb.set(k)
  const ipad = kb.map((x) => x ^ 0x36)
  const opad = kb.map((x) => x ^ 0x5c)
  const inner = sha256(concat(ipad, msg))
  return sha256(concat(opad, inner))
}

function concat(a, b) {
  const o = new Uint8Array(a.length + b.length)
  o.set(a)
  o.set(b, a.length)
  return o
}

const utf8 = (s) => new TextEncoder().encode(String(s))
const signed = (u8) => Array.from(u8, (b) => (b > 127 ? b - 256 : b))
const unsigned = (arr) => Uint8Array.from(arr, (b) => (b < 0 ? b + 256 : b))

function b64decode(s) {
  const bin = atob(String(s))
  const u = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
  return u
}

function b64encode(u8) {
  let s = ''
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000))
  return btoa(s)
}

const pad = (n) => String(n).padStart(2, '0')

export function createShim({ props = {}, clock = () => new Date() } = {}) {
  const cache = new Map()
  const Utilities = {
    DigestAlgorithm: { SHA_256: 'SHA_256' },
    Charset: { UTF_8: 'UTF_8' },
    getUuid: () => crypto.randomUUID(),
    computeDigest: (_alg, text) => signed(sha256(utf8(text))),
    computeHmacSha256Signature: (text, key) => signed(hmacSha256(utf8(key), utf8(text))),
    base64Decode: (s) => signed(b64decode(s)),
    base64Encode: (bytes) => b64encode(unsigned(bytes)),
    // Hanya zona Asia/Jakarta (UTC+7) dan dua pola yang dipakai kode.
    formatDate(date, _tz, pattern) {
      const d = new Date(date.getTime() + 7 * 3600 * 1000)
      const ymd = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
      if (pattern === 'yyyy-MM-dd') return ymd
      return `${ymd}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
    },
  }
  const CacheService = {
    getScriptCache: () => ({
      get(k) {
        const e = cache.get(k)
        if (!e) return null
        if (e.exp < clock().getTime()) {
          cache.delete(k)
          return null
        }
        return e.v
      },
      put(k, v, ttl = 600) {
        cache.set(k, { v: String(v), exp: clock().getTime() + ttl * 1000 })
      },
      remove(k) {
        cache.delete(k)
      },
    }),
  }
  const PropertiesService = {
    getScriptProperties: () => ({
      getProperty: (k) => (k in props ? props[k] : null),
      setProperty: (k, v) => {
        props[k] = String(v)
      },
      deleteProperty: (k) => {
        delete props[k]
      },
    }),
  }
  const LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }
  const ContentService = {
    MimeType: { JSON: 'json' },
    createTextOutput: (content) => ({ content, setMimeType() { return this } }),
  }
  return { Utilities, CacheService, PropertiesService, LockService, ContentService, console }
}

// Database tiruan dengan antarmuka yang sama dengan makeSheetDb_().
export function memDb(snapshot) {
  const t = snapshot ? JSON.parse(JSON.stringify(snapshot)) : {}
  const tab = (n) => {
    if (!t[n]) throw Object.assign(new Error(`Sheet "${n}" belum ada.`), { apiCode: 'SKEMA' })
    return t[n]
  }
  const pick = (heads, o) => Object.fromEntries(heads.map((h) => [h, o[h] === undefined || o[h] === null ? '' : o[h]]))
  return {
    all: (n) => tab(n).rows.map((r) => ({ ...r })),
    insert(n, o) {
      const s = tab(n)
      s.rows.push(pick(s.heads, o))
    },
    update(n, key, val, patch) {
      const s = tab(n)
      const r = s.rows.find((x) => String(x[key]) === String(val))
      if (!r) return false
      for (const h of s.heads) if (patch[h] !== undefined) r[h] = patch[h] === null ? '' : patch[h]
      return true
    },
    remove(n, key, val) {
      const s = tab(n)
      const i = s.rows.findIndex((x) => String(x[key]) === String(val))
      if (i < 0) return false
      s.rows.splice(i, 1)
      return true
    },
    ensure(n, heads) {
      const s = (t[n] ??= { heads: [], rows: [] })
      const tambah = heads.filter((h) => !s.heads.includes(h))
      s.heads.push(...tambah)
      for (const r of s.rows) for (const h of tambah) r[h] = ''
      return tambah
    },
    snapshot: () => JSON.parse(JSON.stringify(t)),
  }
}

// Drive tiruan dengan antarmuka yang sama dengan makeDriveFiles_().
export function memFiles(snapshot) {
  const f = new Map(snapshot ?? [])
  return {
    create(name, mime, base64) {
      const id = 'f_' + crypto.randomUUID().replace(/-/g, '')
      f.set(id, { name, mime, base64, folder: 'nota', publik: false })
      return id
    },
    read(id) {
      const x = f.get(id)
      if (!x) throw new Error('Berkas tidak ada')
      return { mime: x.mime, base64: x.base64 }
    },
    archive(id) {
      const x = f.get(id)
      if (x) x.folder = 'arsip'
    },
    publicFiles: () => [...f].filter(([, x]) => x.publik && x.folder === 'nota').map(([id]) => id),
    makePrivate(id) {
      f.get(id).publik = false
    },
    snapshot: () => [...f],
    _peek: f,
  }
}

export const GAS_EXPORTS = [
  'handle', 'doPost', 'doGet', 'setBackends_', 'siapkanSkema', 'buatAdminPertama', 'seedDev',
  'cekHarian', 'cekMingguan', 'cekFotoPublik_', 'cekDataYatim_', 'dataEkspor_',
]

// Jalankan semua file .gs dalam satu lingkup, seperti satu project Apps Script.
export function loadGas(sources, shim) {
  const names = Object.keys(shim)
  const body = `${sources.join('\n;\n')}\nreturn { ${GAS_EXPORTS.join(', ')} };`
  return new Function(...names, body)(...names.map((n) => shim[n]))
}
