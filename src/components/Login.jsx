import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setProses(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) {
      setError(
        error.message === 'Invalid login credentials' ? 'Email atau password salah.' : `Gagal masuk: ${error.message}`,
      )
      setProses(false)
    }
  }

  return (
    <div className="login-wrap">
      <form className="login form" onSubmit={submit}>
        <h1>Planet Production</h1>
        <p className="login-sub">Masuk untuk melihat jadwal sewa</p>
        <label>
          Email
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={proses}>
          {proses ? 'Masuk…' : 'Masuk'}
        </button>
      </form>
    </div>
  )
}
