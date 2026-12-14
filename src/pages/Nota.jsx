import { useCallback, useEffect, useMemo, useState } from 'react'
import FotoNota from '../components/FotoNota'
import Modal from '../components/Modal'
import NotaView from '../components/NotaView'
import { api } from '../lib/api'
import { JENIS } from '../lib/constants'
import { judulRow } from '../lib/entitas'
import { formatRentang, formatRupiah } from '../lib/format'
import { bisa, useApp } from '../lib/konteks'

export default function Nota() {
  const { hak } = useApp()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [hanyaFoto, setHanyaFoto] = useState(false)
  const [buka, setBuka] = useState(null)
  const [cetak, setCetak] = useState(null)
  const jenisList = ['vl', 'rental'].filter((j) => bisa(hak, j === 'vl' ? 'vl' : 'sewa', false))

  const kunci = jenisList.join(',')
  const muat = useCallback(
    () =>
      Promise.all(kunci.split(',').filter(Boolean).map((j) => api(`${j}.list`, {}).then((rs) => rs.map((r) => ({ jenis: j, row: r })))))
      .then((x) => setRows(x.flat().sort((a, b) => b.row.tanggal_mulai.localeCompare(a.row.tanggal_mulai))))
      .catch((e) => setError(e.message)),
    [kunci],
  )

  useEffect(() => void muat(), [muat])

  const hasil = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (rows ?? []).filter(({ jenis, row }) => {
      if (hanyaFoto && !(row.foto ?? []).length) return false
      return !s || [row.nomor, judulRow(jenis, row), row.klien, row.lokasi].join(' ').toLowerCase().includes(s)
    })
  }, [rows, q, hanyaFoto])

  const tulis = (j) => bisa(hak, j === 'vl' ? 'nota' : 'sewa', true)

  return (
    <section>
      <div className="page-head">
        <h2>Nota</h2>
      </div>
      <div className="filter">
        <input placeholder="Cari nomor, nama, lokasi…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="cek">
          <input type="checkbox" checked={hanyaFoto} onChange={(e) => setHanyaFoto(e.target.checked)} /> Hanya yang ada foto
        </label>
      </div>
      {error && <p className="error banner">{error}</p>}
      {!rows && !error && <p className="muted">Memuat…</p>}
      <ul className="kartu-list">
        {hasil.slice(0, 200).map(({ jenis, row }) => (
          <li key={jenis + row.id}>
            <button type="button" className="kartu" onClick={() => setBuka({ jenis, row })}>
              <span className="kartu-tgl">
                <em className="badge" style={{ background: JENIS[jenis].warna, color: '#fff' }}>
                  {JENIS[jenis].label}
                </em>{' '}
                {formatRentang(row.tanggal_mulai, row.tanggal_selesai)}
              </span>
              <strong>{judulRow(jenis, row)}</strong>
              <span className="kartu-kaki">
                <span className="muted">{row.nomor}</span>
                <span>{formatRupiah(jenis === 'vl' ? row.harga : row.total)}</span>
                <span className="muted">📷 {(row.foto ?? []).length}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {buka && (
        <Modal title={`Nota ${buka.row.nomor} · ${judulRow(buka.jenis, buka.row)}`} onClose={() => setBuka(null)}>
          <FotoNota
            jenis={buka.jenis}
            row={buka.row}
            bolehTulis={tulis(buka.jenis)}
            onBerubah={(p) => {
              setBuka((b) => ({ ...b, row: { ...b.row, ...p } }))
              muat()
            }}
          />
          <div className="actions">
            <span className="spacer" />
            <button type="button" className="secondary" onClick={() => setCetak(buka)}>
              🧾 Nota otomatis / cetak
            </button>
          </div>
        </Modal>
      )}
      {cetak && <NotaView jenis={cetak.jenis} row={cetak.row} onTutup={() => setCetak(null)} />}
    </section>
  )
}
