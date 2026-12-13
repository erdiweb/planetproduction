import { useState } from 'react'
import { KATEGORI } from '../lib/constants'
import { formatRupiah, totalHarga } from '../lib/jadwal'
import Modal from './Modal'

const itemKosong = () => ({ kategori: 'lighting', keterangan: '', jumlah: 1, harga: '' })

export default function JadwalForm({ awal, onSimpan, onHapus, onTutup }) {
  const [data, setData] = useState(() => ({
    penyewa: '',
    telepon: '',
    lokasi: '',
    catatan: '',
    ...awal,
    items: awal.items?.length ? awal.items : [itemKosong()],
  }))
  const [error, setError] = useState('')

  const set = (field) => (e) => setData((d) => ({ ...d, [field]: e.target.value }))

  const setItem = (i, field, value) =>
    setData((d) => ({ ...d, items: d.items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)) }))

  const tambahItem = () => setData((d) => ({ ...d, items: [...d.items, itemKosong()] }))
  const hapusItem = (i) => setData((d) => ({ ...d, items: d.items.filter((_, idx) => idx !== i) }))

  const submit = (e) => {
    e.preventDefault()
    if (data.selesai < data.mulai) {
      setError('Tanggal selesai tidak boleh sebelum tanggal mulai.')
      return
    }
    if (data.items.length === 0) {
      setError('Tambahkan minimal satu item sewa.')
      return
    }
    onSimpan({
      ...data,
      penyewa: data.penyewa.trim(),
      items: data.items.map((it) => ({
        ...it,
        jumlah: Number(it.jumlah) || 0,
        harga: Number(it.harga) || 0,
      })),
    })
  }

  return (
    <Modal title={data.id ? 'Edit jadwal sewa' : 'Jadwal sewa baru'} onClose={onTutup}>
      <form onSubmit={submit} className="form">
        <label>
          Nama penyewa / acara
          <input required autoFocus value={data.penyewa} onChange={set('penyewa')} />
        </label>
        <div className="row">
          <label>
            Tanggal mulai
            <input type="date" required value={data.mulai} onChange={set('mulai')} />
          </label>
          <label>
            Tanggal selesai
            <input type="date" required value={data.selesai} onChange={set('selesai')} />
          </label>
        </div>
        <div className="row">
          <label>
            No. telepon
            <input type="tel" value={data.telepon} onChange={set('telepon')} />
          </label>
          <label>
            Lokasi
            <input value={data.lokasi} onChange={set('lokasi')} />
          </label>
        </div>

        <fieldset>
          <legend>Item sewa</legend>
          <div className="items">
            {data.items.map((it, i) => (
              <div className="item" key={i}>
                <select
                  aria-label="Kategori"
                  value={it.kategori}
                  onChange={(e) => setItem(i, 'kategori', e.target.value)}
                >
                  {KATEGORI.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Keterangan"
                  placeholder="Keterangan (mis. Moving head 8 unit)"
                  value={it.keterangan}
                  onChange={(e) => setItem(i, 'keterangan', e.target.value)}
                />
                <input
                  aria-label="Jumlah"
                  type="number"
                  min="0"
                  className="num"
                  value={it.jumlah}
                  onChange={(e) => setItem(i, 'jumlah', e.target.value)}
                />
                <input
                  aria-label="Harga satuan"
                  type="number"
                  min="0"
                  placeholder="Harga"
                  className="harga"
                  value={it.harga}
                  onChange={(e) => setItem(i, 'harga', e.target.value)}
                />
                <button type="button" className="icon" aria-label="Hapus item" onClick={() => hapusItem(i)}>
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="items-foot">
            <button type="button" className="secondary" onClick={tambahItem}>
              + Tambah item
            </button>
            <strong>Total: {formatRupiah(totalHarga(data))}</strong>
          </div>
        </fieldset>

        <label>
          Catatan
          <textarea rows={2} value={data.catatan} onChange={set('catatan')} />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="actions">
          {data.id && (
            <button
              type="button"
              className="danger"
              onClick={() => window.confirm(`Hapus jadwal "${data.penyewa}"?`) && onHapus(data.id)}
            >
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
