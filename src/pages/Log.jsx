import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function Log() {
  const [rows, setRows] = useState(null)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const t = setTimeout(() => {
      api('log.list', { q, batas: 300 }).then(setRows).catch((e) => setError(e.message))
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  return (
    <section>
      <div className="page-head">
        <h2>Log aktivitas</h2>
      </div>
      <input placeholder="Cari user, aksi, nomor…" value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <div className="tabel-wrap">
        <table className="tabel">
          <thead>
            <tr>
              <th>Waktu</th>
              <th>User</th>
              <th>Aksi</th>
              <th>Data</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r) => (
              <tr key={r.id}>
                <td className="nowrap">{r.waktu.replace('T', ' ')}</td>
                <td>{r.user}</td>
                <td>{r.aksi}</td>
                <td>
                  {r.entitas} {r.nomor}
                </td>
                <td className="kecil">{r.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
