import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: service worker hanya untuk tampilan aplikasi (shell). Data selalu dari server.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', async () => {
    const reg = await navigator.serviceWorker.register('/sw.js')
    // Muat ulang hanya setelah pengguna menekan tombol, bukan saat pemasangan pertama.
    let minta = false
    const tawarkan = (sw) => {
      const el = document.createElement('div')
      el.className = 'toast'
      el.innerHTML = 'Versi baru tersedia. <button type="button">Muat ulang</button>'
      el.querySelector('button').onclick = () => {
        minta = true
        sw.postMessage('SKIP_WAITING')
      }
      document.body.appendChild(el)
    }
    if (reg.waiting && navigator.serviceWorker.controller) tawarkan(reg.waiting)
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing
      sw?.addEventListener('statechange', () => {
        if (sw.state === 'installed' && navigator.serviceWorker.controller) tawarkan(sw)
      })
    })
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!minta) return
      minta = false
      location.reload()
    })
    setInterval(() => reg.update(), 30 * 60 * 1000)
  })
}
