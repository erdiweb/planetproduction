import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Membuat dist/sw.js dengan daftar aset hasil build, supaya setiap rilis
// punya service worker baru dan pengguna mendapat tawaran "Versi baru tersedia".
function serviceWorker() {
  return {
    name: 'planet-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const aset = Object.keys(bundle).map((f) => '/' + f)
      aset.push('/manifest.webmanifest', '/icon-192.png', '/icon-512.png')
      const kode = readFileSync(new URL('./src/sw-template.js', import.meta.url), 'utf8')
        .replace('__VERSI__', Date.now().toString(36))
        .replace('__ASET__', JSON.stringify(aset))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: kode })
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
})
