import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { formatRentang, formatTanggal } from '../lib/format'

export default function Artis() {
  const [daftar, setDaftar] = useState(null)
  const [nama, setNama] = useState('')
  const [jadwal, setJadwal] = useState(null)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api('artis.list').then(setDaftar).catch((e) => setError(e.message))
  }, [])

  const pilih = (n) => {
    setNama(n)
    setJadwal(null)
    api('artis.list', { nama: n }).then(setJadwal).catch((e) => setError(e.message))
  }

  const list = (daftar ?? []).filter((x) => x.nama.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <section className="dua-kolom">
      <div>
        <h2>Artis, talent &amp; pemain</h2>
        <input placeholder="Cari nama…" value={q} onChange={(e) => setQ(e.target.value)} />
        {error && <p className="error">{error}</p>}
        {!daftar && <p className="muted">Memuat…</p>}
        <ul className="daftar">
          {list.map((x) => (
            <li key={x.nama}>
              <button type="button" className={x.nama === nama ? 'aktif' : ''} onClick={() => pilih(x.nama)}>
                <strong>{x.nama}</strong>
                <span className="muted">
                  {x.talent} booking · {x.orkes} orkes{x.berikutnya ? ` · berikutnya ${formatTanggal(x.berikutnya)}` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        {nama && <h2>Jadwal {nama}</h2>}
        {nama && !jadwal && <p className="muted">Memuat…</p>}
        {jadwal && jadwal.length === 0 && <p className="muted">Belum ada jadwal.</p>}
        <ul className="kartu-list">
          {(jadwal ?? []).map((r) => (
            <li key={r.jenis + r.id}>
              <div className={`kartu status-${r.status}`}>
                <span className="kartu-tgl">
                  {formatRentang(r.tanggal_mulai, r.tanggal_selesai)} · {r.waktu}
                </span>
                <strong>{r.judul}</strong>
                <span className="kartu-kaki">
                  <em className={`badge ${r.status}`}>{r.status}</em>
                  <span className="muted">
                    {r.peran} · {r.nomor}
                  </span>
                  {r.lokasi && <span className="muted">{r.lokasi}</span>}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
