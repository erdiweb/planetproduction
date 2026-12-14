import { useState } from 'react'
import Modal from '../components/Modal'
import { api } from '../lib/api'
import { KATEGORI, KATEGORI_BY_ID } from '../lib/constants'
import { bisa, useApp } from '../lib/konteks'

function FormAlat({ awal, onTutup, onSimpan }) {
  const [d, setD] = useState(awal)
  const [error, setError] = useState('')
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e.target.value }))

  const simpan = async (e) => {
    e.preventDefault()
    try {
      await api('alat.save', d)
      onSimpan()
    } catch (err) {
      setError(err.message)
    }
  }
  const hapus = async () => {
    if (!window.confirm(`Hapus alat "${d.nama}"? Bila masih tercatat di jadwal, alat hanya dinonaktifkan.`)) return
    try {
      const r = await api('alat.delete', { id: d.id, versi: d.versi })
      if (r.pesan) window.alert(r.pesan)
      onSimpan()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={d.id ? `Alat: ${awal.nama}` : 'Alat baru'} onClose={onTutup}>
      <form className="form" onSubmit={simpan}>
        <label>
          Nama alat
          <input required value={d.nama} onChange={set('nama')} />
        </label>
        <div className="row">
          <label>
            Kategori
            <select value={d.kategori} onChange={set('kategori')}>
              {KATEGORI.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Jumlah stok
            <input type="number" min="1" placeholder="Kosong = 1 unit" value={d.jumlah_stok} onChange={set('jumlah_stok')} />
          </label>
        </div>
        <label className="cek">
          <input type="checkbox" checked={d.aktif !== '0'} onChange={(e) => setD((x) => ({ ...x, aktif: e.target.checked ? '1' : '0' }))} /> Aktif (bisa dipilih di jadwal)
        </label>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          {d.id && (
            <button type="button" className="danger" onClick={hapus}>
              Hapus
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

export default function Alat() {
  const { hak, alat, muatUlangMeta } = useApp()
  const [form, setForm] = useState(null)
  const bolehTulis = bisa(hak, 'alat', true)

  return (
    <section>
      <div className="page-head">
        <h2>Master alat</h2>
        {bolehTulis && (
          <button type="button" onClick={() => setForm({ nama: '', kategori: 'lighting', jumlah_stok: '', aktif: '1' })}>
            + Tambah alat
          </button>
        )}
      </div>
      <p className="muted kecil">Stok dipakai untuk cek bentrok. Stok kosong berarti alat hanya bisa dipakai satu acara pada satu waktu.</p>
      <div className="tabel-wrap">
        <table className="tabel">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Kategori</th>
              <th className="r">Stok</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {alat.map((a) => (
              <tr key={a.id} className={bolehTulis ? 'klik' : ''} onClick={() => bolehTulis && setForm(a)}>
                <td>{a.nama}</td>
                <td>{KATEGORI_BY_ID[a.kategori]?.label}</td>
                <td className="r">{a.jumlah_stok || '1 (tunggal)'}</td>
                <td>{a.aktif === '0' ? 'Nonaktif' : 'Aktif'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form && (
        <FormAlat
          awal={form}
          onTutup={() => setForm(null)}
          onSimpan={() => {
            setForm(null)
            muatUlangMeta()
          }}
        />
      )}
    </section>
  )
}
