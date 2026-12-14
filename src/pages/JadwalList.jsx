import { useCallback, useEffect, useMemo, useState } from 'react'
import JadwalForm from '../components/JadwalForm'
import { api } from '../lib/api'
import { STATUS } from '../lib/constants'
import { todayISO } from '../lib/dates'
import { barisKosong, ENTITAS, judulRow } from '../lib/entitas'
import { formatRentang, formatRupiah, linkPeta, linkWa } from '../lib/format'
import { bisa, useApp } from '../lib/konteks'

const PER_HALAMAN = 50

function info(jenis, r) {
  if (jenis === 'orkes') return (r.pemain ?? []).join(', ')
  if (jenis === 'vl') return `${r.layanan} · ${formatRupiah(r.harga)}`
  if (jenis === 'talent') return `${r.peran}${r.kunci === '1' ? ' · kunci tanggal' : ''}${r.fee ? ' · ' + formatRupiah(r.fee) : ''}`
  if (jenis === 'rental') return `${(r.items ?? []).length} item · ${formatRupiah(r.total)}`
  return ''
}

export default function JadwalList({ jenis }) {
  const ent = ENTITAS[jenis]
  const { hak, muatUlangMeta } = useApp()
  const bolehTulis = bisa(hak, ent.menu, true)
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState({ q: '', bulan: '', tanggal: '', status: '', layanan: '', arsip: false, lewat: false })
  const [batas, setBatas] = useState(PER_HALAMAN)
  const [form, setForm] = useState(null)

  const muat = useCallback(() => {
    api(`${jenis}.list`, { arsip: filter.arsip })
      .then((r) => {
        setRows(r)
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [jenis, filter.arsip])

  useEffect(muat, [muat])

  const hasil = useMemo(() => {
    const q = filter.q.trim().toLowerCase()
    const hari = todayISO()
    return (rows ?? []).filter((r) => {
      if (!filter.arsip && !filter.lewat && !filter.bulan && !filter.tanggal && r.tanggal_selesai < hari) return false
      if (filter.status && r.status !== filter.status) return false
      if (filter.layanan && r.layanan !== filter.layanan) return false
      if (filter.bulan && !(r.tanggal_mulai.slice(0, 7) <= filter.bulan && filter.bulan <= r.tanggal_selesai.slice(0, 7))) return false
      if (filter.tanggal && !(r.tanggal_mulai <= filter.tanggal && filter.tanggal <= r.tanggal_selesai)) return false
      if (q && ![r.nomor, judulRow(jenis, r), r.klien, r.lokasi, info(jenis, r)].join(' ').toLowerCase().includes(q)) return false
      return true
    })
  }, [rows, filter, jenis])

  const setF = (k, v) => {
    setFilter((f) => ({ ...f, [k]: v }))
    setBatas(PER_HALAMAN)
  }
  const reset = () => setFilter({ q: '', bulan: '', tanggal: '', status: '', layanan: '', arsip: false, lewat: false })

  const teksWa = `Jadwal ${ent.label}\n\n` + hasil.map((r) => `${r.nomor} · ${formatRentang(r.tanggal_mulai, r.tanggal_selesai)} (${r.waktu})\n${judulRow(jenis, r)}${r.lokasi ? ' – ' + r.lokasi : ''} [${r.status}]`).join('\n\n')

  return (
    <section>
      <div className="page-head">
        <h2>{ent.label}</h2>
        {bolehTulis && (
          <button type="button" onClick={() => setForm(barisKosong(jenis, todayISO()))}>
            + Tambah
          </button>
        )}
      </div>

      <div className="filter">
        <input placeholder="Cari nama, nomor, lokasi…" value={filter.q} onChange={(e) => setF('q', e.target.value)} />
        <input type="month" aria-label="Bulan" value={filter.bulan} onChange={(e) => setF('bulan', e.target.value)} />
        <input type="date" aria-label="Tanggal" value={filter.tanggal} onChange={(e) => setF('tanggal', e.target.value)} />
        {!filter.arsip && (
          <select aria-label="Status" value={filter.status} onChange={(e) => setF('status', e.target.value)}>
            <option value="">Semua status</option>
            {STATUS.filter((s) => s.id !== 'batal').map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        )}
        {jenis === 'vl' && (
          <select aria-label="Layanan" value={filter.layanan} onChange={(e) => setF('layanan', e.target.value)}>
            <option value="">Semua layanan</option>
            <option value="lighting">Lighting</option>
            <option value="videotron">Videotron</option>
            <option value="keduanya">Lighting + Videotron</option>
          </select>
        )}
        <label className="cek">
          <input type="checkbox" checked={filter.lewat} onChange={(e) => setF('lewat', e.target.checked)} /> Termasuk yang lewat
        </label>
        <label className="cek">
          <input type="checkbox" checked={filter.arsip} onChange={(e) => setF('arsip', e.target.checked)} /> Arsip (batal)
        </label>
        <button type="button" className="secondary" onClick={reset}>
          Reset
        </button>
        <a className="button secondary" href={linkWa(teksWa)} target="_blank" rel="noreferrer">
          Kirim WA ({hasil.length})
        </a>
      </div>

      {error && (
        <p className="error banner">
          {error}{' '}
          <button type="button" className="secondary" onClick={muat}>
            Coba lagi
          </button>
        </p>
      )}
      {!rows && !error && <p className="muted">Memuat…</p>}
      {rows && hasil.length === 0 && <p className="muted">Tidak ada jadwal yang cocok.</p>}

      <ul className="kartu-list">
        {hasil.slice(0, batas).map((r) => (
          <li key={r.id}>
            <button type="button" className={`kartu status-${r.status}`} onClick={() => setForm(r)}>
              <span className="kartu-tgl">
                {formatRentang(r.tanggal_mulai, r.tanggal_selesai)} · {r.waktu}
              </span>
              <strong>{judulRow(jenis, r)}</strong>
              <span className="muted">{info(jenis, r)}</span>
              <span className="kartu-kaki">
                <em className={`badge ${r.status}`}>{r.status}</em>
                <span className="muted">{r.nomor}</span>
                {r.timpa_alasan && <em className="badge timpa">bentrok ditimpa</em>}
                {(r.foto ?? []).length > 0 && <span className="muted">📷 {r.foto.length}</span>}
              </span>
            </button>
            {r.lokasi && (
              <a className="kartu-peta" href={linkPeta(r.lokasi)} target="_blank" rel="noreferrer" title={r.lokasi}>
                📍
              </a>
            )}
          </li>
        ))}
      </ul>
      {hasil.length > batas && (
        <button type="button" className="secondary lebar" onClick={() => setBatas((b) => b + PER_HALAMAN)}>
          Muat lebih banyak ({hasil.length - batas} lagi)
        </button>
      )}

      {form && (
        <JadwalForm
          jenis={jenis}
          awal={form}
          onTutup={() => setForm(null)}
          onBerubah={() => {
            muat()
            muatUlangMeta()
          }}
        />
      )}
    </section>
  )
}
