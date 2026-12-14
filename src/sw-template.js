// Service worker Planet Production. Dibuat saat build oleh vite.config.js.
// Hanya menyimpan tampilan aplikasi. Permintaan ke API (POST, domain lain)
// tidak disentuh sama sekali: selalu langsung ke jaringan.
const VERSI = '__VERSI__'
const ASET = __ASET__
const CACHE = 'planet-shell-' + VERSI

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', ...ASET])))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/')))
    return
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)))
})
