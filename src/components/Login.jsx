import { useState } from 'react'
import { api, modeUji, setToken } from '../lib/api'

export default function Login({ pesan, onMasuk }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setProses(true)
    try {
      const r = await api('login', { username: username.trim(), password })
      setToken(r.token)
      onMasuk()
    } catch (err) {
      setError(err.message)
      setProses(false)
    }
  }

  return (
    <div className="login-wrap">
      <form className="login form" onSubmit={submit}>
        <h1>Planet Production</h1>
        <p className="login-sub">Masuk untuk melihat jadwal</p>
        {pesan && <p className="error">{pesan}</p>}
        <label>
          Username
          <input required autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={proses}>
          {proses ? 'Masuk…' : 'Masuk'}
        </button>
        {modeUji && <p className="muted kecil">Mode uji lokal: akun admin, aan, erdy, crew. Password: planet123</p>}
      </form>
    </div>
  )
}
