import { useCallback, useEffect, useState } from 'react'
import Modal from '../components/Modal'
import { api } from '../lib/api'
import { todayISO } from '../lib/dates'
import { TEKNIS } from '../lib/entitas'
import { formatRentang } from '../lib/format'
import { bisa, useApp } from '../lib/konteks'

function FormTeknis({ awal, bolehTulis, onTutup, onSimpan }) {
  const [data, setData] = useState(awal)
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  const simpan = async (e) => {
    e.preventDefault()
    setProses(true)
    setError('')
    try {
      const payload = { id: data.id, versi: data.versi }
      TEKNIS.forEach(([k]) => (payload[k] = data[k] ?? ''))
      const r = await api('teknis.save', payload)
      onSimpan(r)
    } catch (err) {
      setError(err.message)
      setProses(false)
    }
  }

  return (
    <Modal title={`Teknis ${data.nomor} · ${data.acara}`} onClose={onTutup}>
      <form className="form" onSubmit={simpan}>
        <p className="muted">
          {formatRentang(data.tanggal_mulai, data.tanggal_selesai)} · {data.waktu} · {data.lokasi}
          <br />
          Pemain: {(data.pemain ?? []).join(', ') || '-'}
        </p>
        <fieldset className="polos" disabled={!bolehTulis}>
          {TEKNIS.map(([k, l]) => (
            <label key={k}>
              {l}
              <input value={data[k] ?? ''} onChange={(e) => setData((d) => ({ ...d, [k]: e.target.value }))} />
            </label>
          ))}
        </fieldset>
        <p className="muted kecil">Bila Lighting atau LED diisi, order Videotron &amp; Lighting dibuat atau diperbarui otomatis.</p>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <span className="spacer" />
          <button type="button" className="secondary" onClick={onTutup}>
            Tutup
          </button>
          {bolehTulis && (
            <button type="submit" disabled={proses}>
              {proses ? 'Menyimpan…' : 'Simpan teknis'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}

export default function Teknis() {
  const { hak } = useApp()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [pilih, setPilih] = useState(null)
  const [pesan, setPesan] = useState('')

  const muat = useCallback(() => {
    api('orkes.list', { dari: todayISO() }).then(setRows).catch((e) => setError(e.message))
  }, [])
  useEffect(muat, [muat])

  return (
    <section>
      <div className="page-head">
        <h2>Teknis panggung</h2>
      </div>
      {pesan && <p className="info">{pesan}</p>}
      {error && <p className="error banner">{error}</p>}
      {!rows && !error && <p className="muted">Memuat…</p>}
      <div className="tabel-wrap">
        <table className="tabel">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Acara</th>
              {TEKNIS.map(([k, l]) => (
                <th key={k}>{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r) => (
              <tr key={r.id} onClick={() => setPilih(r)} className="klik">
                <td>{formatRentang(r.tanggal_mulai, r.tanggal_selesai)}</td>
                <td>
                  <strong>{r.acara}</strong>
                  <br />
                  <span className="muted kecil">{r.nomor}</span>
                </td>
                {TEKNIS.map(([k]) => (
                  <td key={k}>{r[k]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pilih && (
        <FormTeknis
          awal={pilih}
          bolehTulis={bisa(hak, 'teknis', true)}
          onTutup={() => setPilih(null)}
          onSimpan={(r) => {
            setPilih(null)
            setPesan(r.vl ? `Teknis tersimpan. Order VL ${r.vl.nomor} ikut diperbarui.` : 'Teknis tersimpan.')
            muat()
          }}
        />
      )}
    </section>
  )
}
