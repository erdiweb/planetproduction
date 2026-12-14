import { useEffect, useState } from 'react'
import Modal from '../components/Modal'
import { api } from '../lib/api'
import { ROLE_LABEL } from '../lib/constants'

function FormUser({ awal, onTutup, onSimpan }) {
  const [d, setD] = useState(awal)
  const [error, setError] = useState('')
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e.target.value }))

  const simpan = async (e) => {
    e.preventDefault()
    try {
      await api('user.save', d)
      onSimpan()
    } catch (err) {
      setError(err.message)
    }
  }
  const reset = async () => {
    const pw = window.prompt('Password sementara baru (min. 8 karakter). User wajib menggantinya saat masuk:')
    if (!pw) return
    try {
      await api('user.resetPassword', { id: d.id, password: pw })
      window.alert('Password direset. Semua sesi user ini dikeluarkan.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={d.id ? `Akun ${awal.username}` : 'Akun baru'} onClose={onTutup}>
      <form className="form" onSubmit={simpan}>
        <div className="row">
          <label>
            Username
            <input required value={d.username} onChange={set('username')} autoCapitalize="none" />
          </label>
          <label>
            Nama
            <input value={d.nama} onChange={set('nama')} />
          </label>
        </div>
        <div className="row">
          <label>
            Role
            <select value={d.role} onChange={set('role')}>
              {Object.entries(ROLE_LABEL).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select value={d.status} onChange={set('status')}>
              <option>Aktif</option>
              <option>Nonaktif</option>
            </select>
          </label>
        </div>
        {!d.id && (
          <label>
            Password sementara (min. 8 karakter)
            <input type="text" required minLength={8} value={d.password ?? ''} onChange={set('password')} />
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <div className="actions">
          {d.id && (
            <button type="button" className="secondary" onClick={reset}>
              Reset password
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="secondary" onClick={onTutup}>
            Batal
          </button>
          <button type="submit">Simpan</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Pengaturan() {
  const [users, setUsers] = useState(null)
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const muat = () => api('user.list').then(setUsers).catch((e) => setError(e.message))
  useEffect(() => void muat(), [])

  return (
    <section>
      <div className="page-head">
        <h2>Akun tim</h2>
        <button type="button" onClick={() => setForm({ username: '', nama: '', role: 'crew', status: 'Aktif' })}>
          + Akun baru
        </button>
      </div>
      <p className="muted kecil">Admin: semua. Editor Orkes: orkes, teknis, talent, artis, sewa, alat. Editor VL: videotron &amp; lighting dan nota. Crew: hanya melihat.</p>
      {error && <p className="error">{error}</p>}
      <div className="tabel-wrap">
        <table className="tabel">
          <thead>
            <tr>
              <th>Username</th>
              <th>Nama</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(users ?? []).map((u) => (
              <tr key={u.id} className="klik" onClick={() => setForm(u)}>
                <td>{u.username}</td>
                <td>{u.nama}</td>
                <td>{ROLE_LABEL[u.role]}</td>
                <td>
                  {u.status}
                  {u.must_change_password && <span className="muted kecil"> · password sementara</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form && (
        <FormUser
          awal={form}
          onTutup={() => setForm(null)}
          onSimpan={() => {
            setForm(null)
            muat()
          }}
        />
      )}
    </section>
  )
}
