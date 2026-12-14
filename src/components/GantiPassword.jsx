import { useState } from 'react'
import { api } from '../lib/api'

export default function GantiPassword({ wajib, onSelesai, onBatal }) {
  const [lama, setLama] = useState('')
  const [baru, setBaru] = useState('')
  const [ulang, setUlang] = useState('')
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (baru !== ulang) return setError('Password baru dan ulangannya tidak sama.')
    setError('')
    setProses(true)
    try {
      await api('auth.gantiPassword', { lama, baru })
      onSelesai()
    } catch (err) {
      setError(err.message)
      setProses(false)
    }
  }

  return (
    <div className="login-wrap">
      <form className="login form" onSubmit={submit}>
        <h1>Ganti password</h1>
        {wajib && <p className="login-sub">Password Anda masih sementara. Ganti dulu sebelum lanjut.</p>}
        <label>
          Password lama
          <input type="password" required autoComplete="current-password" value={lama} onChange={(e) => setLama(e.target.value)} />
        </label>
        <label>
          Password baru (min. 8 karakter)
          <input type="password" required minLength={8} autoComplete="new-password" value={baru} onChange={(e) => setBaru(e.target.value)} />
        </label>
        <label>
          Ulangi password baru
          <input type="password" required minLength={8} autoComplete="new-password" value={ulang} onChange={(e) => setUlang(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={proses}>
          {proses ? 'Menyimpan…' : 'Simpan password'}
        </button>
        {onBatal && (
          <button type="button" className="secondary" onClick={onBatal}>
            Batal
          </button>
        )}
      </form>
    </div>
  )
}
