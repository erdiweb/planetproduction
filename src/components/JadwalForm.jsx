import { useEffect, useId, useState } from 'react'
import { api } from '../lib/api'
import { KATEGORI, STATUS, WAKTU } from '../lib/constants'
import { ENTITAS, judulRow, totalItems } from '../lib/entitas'
import { formatRentang, formatRupiah, linkPeta, linkWa } from '../lib/format'
import { bisa, useApp } from '../lib/konteks'
import FotoNota from './FotoNota'
import Modal from './Modal'
import NotaView from './NotaView'

const pisahTag = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)

function AlatEditor({ value, onChange, alat }) {
  const aktif = alat.filter((a) => a.aktif !== '0')
  const set = (i, k, v) => onChange(value.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  return (
    <div className="items">
      {value.map((x, i) => (
        <div className="item item-alat" key={i}>
          <select aria-label="Alat" value={x.alat_id} onChange={(e) => set(i, 'alat_id', e.target.value)}>
            <option value="">Pilih alat…</option>
            {aktif.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nama} (stok {a.jumlah_stok || 1})
              </option>
            ))}
          </select>
          <input aria-label="Jumlah" type="number" min="1" className="num" value={x.jumlah} onChange={(e) => set(i, 'jumlah', e.target.value)} />
          <button type="button" className="icon" aria-label="Hapus alat" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            ×
          </button>
        </div>
      ))}
      <div className="items-foot">
        <button type="button" className="secondary" onClick={() => onChange([...value, { alat_id: '', jumlah: 1 }])}>
          + Tambah alat
        </button>
        {aktif.length === 0 && <span className="muted kecil">Master alat masih kosong (menu Alat).</span>}
      </div>
    </div>
  )
}

function ItemsEditor({ value, onChange, alat }) {
  const aktif = alat.filter((a) => a.aktif !== '0')
  const set = (i, patch) => onChange(value.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const pilihAlat = (i, id) => {
    const a = alat.find((x) => x.id === id)
    set(i, a ? { alat_id: id, kategori: a.kategori, keterangan: a.nama } : { alat_id: '' })
  }
  return (
    <div className="items">
      {value.map((it, i) => (
        <div className="item item-sewa" key={i}>
          <select aria-label="Alat dari master" value={it.alat_id || ''} onChange={(e) => pilihAlat(i, e.target.value)}>
            <option value="">(bukan alat stok)</option>
            {aktif.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nama}
              </option>
            ))}
          </select>
          <select aria-label="Kategori" value={it.kategori} onChange={(e) => set(i, { kategori: e.target.value })}>
            {KATEGORI.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
          <input aria-label="Keterangan" placeholder="Keterangan" value={it.keterangan} onChange={(e) => set(i, { keterangan: e.target.value })} />
          <input aria-label="Jumlah" type="number" min="0" className="num" value={it.jumlah} onChange={(e) => set(i, { jumlah: e.target.value })} />
          <input aria-label="Harga satuan" type="number" min="0" placeholder="Harga" className="harga" value={it.harga} onChange={(e) => set(i, { harga: e.target.value })} />
          <button type="button" className="icon" aria-label="Hapus item" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            ×
          </button>
        </div>
      ))}
      <div className="items-foot">
        <button
          type="button"
          className="secondary"
          disabled={value.length >= 20}
          onClick={() => onChange([...value, { alat_id: '', kategori: 'lighting', keterangan: '', jumlah: 1, harga: '' }])}
        >
          + Tambah item
        </button>
        <strong>Total: {formatRupiah(totalItems(value))}</strong>
      </div>
    </div>
  )
}

function rapikan(jenis, d) {
  const out = { ...d }
  for (const f of ENTITAS[jenis].fields) {
    if (f.t === 'alat') out[f.n] = (d[f.n] ?? []).filter((x) => x.alat_id).map((x) => ({ alat_id: x.alat_id, jumlah: Number(x.jumlah) || 0 }))
    if (f.t === 'items') out[f.n] = (d[f.n] ?? []).map((it) => ({ ...it, jumlah: Number(it.jumlah) || 0, harga: Number(it.harga) || 0 }))
    if (f.t === 'int') out[f.n] = Number(d[f.n]) || 0
  }
  delete out.foto
  return out
}

export default function JadwalForm({ jenis, awal, onTutup, onBerubah }) {
  const ent = ENTITAS[jenis]
  const { hak, user, saran, alat } = useApp()
  const bolehTulis = bisa(hak, ent.menu, true)
  const bolehFoto = ent.foto && bisa(hak, 'nota', false)
  const [data, setData] = useState(awal)
  const [tagRaw, setTagRaw] = useState(() => (awal.pemain ?? []).join(', '))
  const [error, setError] = useState(null)
  const [alasan, setAlasan] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [nota, setNota] = useState(false)
  const [orkesList, setOrkesList] = useState([])
  const idDl = useId()

  useEffect(() => {
    if (jenis !== 'talent' || !bisa(hak, 'orkes', false)) return
    api('orkes.list', {}).then(setOrkesList).catch(() => {})
  }, [jenis, hak])

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }))

  const simpan = async (timpa) => {
    if (data.tanggal_selesai < data.tanggal_mulai) return setError({ message: 'Tanggal selesai tidak boleh sebelum tanggal mulai.' })
    setMenyimpan(true)
    setError(null)
    try {
      const payload = rapikan(jenis, { ...data, pemain: jenis === 'orkes' ? pisahTag(tagRaw) : data.pemain })
      if (timpa) payload.timpa_alasan = alasan
      const r = await api(`${jenis}.save`, payload)
      onBerubah?.()
      if (!data.id && ent.foto && bolehFoto) {
        // Baris baru tersimpan: form tetap terbuka supaya foto nota bisa ditambah.
        setData(r)
        setError({ info: true, message: `Tersimpan dengan nomor ${r.nomor}. Sekarang foto nota bisa ditambahkan.` })
      } else {
        onTutup()
      }
    } catch (err) {
      setError(err)
    }
    setMenyimpan(false)
  }

  const muatUlang = async () => {
    try {
      const r = await api(`${jenis}.get`, { id: data.id })
      setData(r)
      setTagRaw((r.pemain ?? []).join(', '))
      setError({ info: true, message: 'Data terbaru sudah dimuat. Ulangi perubahan Anda lalu simpan.' })
    } catch (err) {
      setError(err)
    }
  }

  const hapus = async () => {
    try {
      const imp = await api(`${jenis}.impact`, { id: data.id })
      const d = imp.dampak
      const rinci = [
        d.vl && `${d.vl} order VL`,
        d.talent && `${d.talent} booking talent`,
        d.foto && `${d.foto} foto nota (dipindah ke Arsip Nota)`,
      ].filter(Boolean)
      const teks = `Hapus permanen ${imp.nomor} "${imp.judul}"?` + (rinci.length ? `\n\nIkut terhapus: ${rinci.join(', ')}.` : '') + '\n\nSalinannya disimpan di sheet arsip_hapus untuk pemulihan manual.'
      if (!window.confirm(teks)) return
      await api(`${jenis}.delete`, { id: data.id, versi: data.versi })
      onBerubah?.()
      onTutup()
    } catch (err) {
      setError(err)
    }
  }

  const ubahStatusCepat = async (status) => {
    setMenyimpan(true)
    try {
      const r = await api(`${jenis}.status`, { id: data.id, versi: data.versi, status })
      setData((d) => ({ ...d, status: r.status, versi: r.versi }))
      onBerubah?.()
    } catch (err) {
      setError(err)
    }
    setMenyimpan(false)
  }

  const kontak = data.kontak || data.telepon
  const teksWa = `${ent.label} ${data.nomor ?? ''}\n${judulRow(jenis, data)}\n${formatRentang(data.tanggal_mulai, data.tanggal_selesai)} (${data.waktu})${data.lokasi ? `\nLokasi: ${data.lokasi}` : ''}\nStatus: ${data.status}`

  const field = (f) => {
    const v = data[f.n] ?? ''
    const dl = f.saran ? `${idDl}-${f.n}` : undefined
    let input
    if (f.t === 'area') input = <textarea rows={2} value={v} onChange={(e) => set(f.n, e.target.value)} />
    else if (f.t === 'select')
      input = (
        <select value={v} onChange={(e) => set(f.n, e.target.value)}>
          {f.opsi.map(([id, l]) => (
            <option key={id} value={id}>
              {l}
            </option>
          ))}
        </select>
      )
    else if (f.t === 'int') input = <input type="number" min="0" value={v} onChange={(e) => set(f.n, e.target.value)} />
    else if (f.t === 'cek')
      return (
        <label key={f.n} className="cek">
          <input type="checkbox" checked={v === '1'} onChange={(e) => set(f.n, e.target.checked ? '1' : '0')} /> {f.l}
        </label>
      )
    else if (f.t === 'tags')
      input = <input list={dl} placeholder="Pisahkan dengan koma: Rina, Bayu" value={tagRaw} onChange={(e) => setTagRaw(e.target.value)} />
    else if (f.t === 'alat') return (
      <fieldset key={f.n}>
        <legend>{f.l}</legend>
        <AlatEditor value={v || []} onChange={(x) => set(f.n, x)} alat={alat} />
      </fieldset>
    )
    else if (f.t === 'items') return (
      <fieldset key={f.n}>
        <legend>{f.l}</legend>
        <ItemsEditor value={v || []} onChange={(x) => set(f.n, x)} alat={alat} />
      </fieldset>
    )
    else if (f.t === 'orkes')
      input = (
        <select value={v} onChange={(e) => set(f.n, e.target.value)}>
          <option value="">(tidak terkait acara)</option>
          {orkesList.map((o) => (
            <option key={o.id} value={o.id}>
              {o.tanggal_mulai} · {o.acara} ({o.nomor})
            </option>
          ))}
        </select>
      )
    else
      input = (
        <span className="input-aksi">
          <input type={f.t === 'tel' ? 'tel' : 'text'} required={f.req} list={dl} value={v} onChange={(e) => set(f.n, e.target.value)} />
          {f.t === 'lokasi' && bolehTulis && (
            <button
              type="button"
              className="secondary"
              title="Isi dengan lokasi GPS saya"
              onClick={() =>
                navigator.geolocation?.getCurrentPosition(
                  (p) => set(f.n, `https://maps.google.com/?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`),
                  () => setError({ message: 'Lokasi GPS tidak bisa diambil. Izinkan akses lokasi di browser.' }),
                )
              }
            >
              📍
            </button>
          )}
          {f.t === 'lokasi' && v && (
            <a className="button secondary" href={linkPeta(v)} target="_blank" rel="noreferrer">
              Peta
            </a>
          )}
        </span>
      )
    return (
      <label key={f.n}>
        {f.l}
        {input}
        {dl && (
          <datalist id={dl}>
            {(saran?.[f.saran] ?? []).map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </label>
    )
  }

  const judul = data.id ? `${ent.label} ${data.nomor}` : `${ent.label} baru`

  return (
    <Modal title={judul} onClose={onTutup}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          simpan(false)
        }}
      >
        <fieldset className="polos" disabled={!bolehTulis}>
          <div className="row">
            <label>
              Tanggal mulai
              <input type="date" required value={data.tanggal_mulai} onChange={(e) => set('tanggal_mulai', e.target.value)} />
            </label>
            <label>
              Tanggal selesai
              <input type="date" required value={data.tanggal_selesai} onChange={(e) => set('tanggal_selesai', e.target.value)} />
            </label>
          </div>
          <div className="row">
            <label>
              Waktu
              <select value={data.waktu} onChange={(e) => set('waktu', e.target.value)}>
                {WAKTU.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select value={data.status} onChange={(e) => set('status', e.target.value)}>
                {STATUS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {ent.fields.map(field)}
        </fieldset>

        {data.timpa_alasan && <p className="info">Bentrok ditimpa admin: {data.timpa_alasan}</p>}

        {data.id && bolehFoto && (
          <fieldset>
            <legend>Foto nota</legend>
            <FotoNota jenis={jenis} row={data} bolehTulis={bisa(hak, ent.foto, true)} onBerubah={(p) => setData((d) => ({ ...d, ...p }))} />
          </fieldset>
        )}

        {error && (
          <div className={error.info ? 'info' : 'error'}>
            <p>{error.message}</p>
            {error.code === 'BENTROK' && Array.isArray(error.detail) && error.detail.length > 1 && (
              <ul>
                {error.detail.map((b, i) => (
                  <li key={i}>{b.pesan}</li>
                ))}
              </ul>
            )}
            {error.code === 'BENTROK' && user.role === 'admin' && (
              <div className="timpa">
                <input placeholder="Alasan menimpa bentrok (wajib, masuk log)" value={alasan} onChange={(e) => setAlasan(e.target.value)} />
                <button type="button" className="danger" disabled={alasan.trim().length < 5 || menyimpan} onClick={() => simpan(true)}>
                  Simpan tetap
                </button>
              </div>
            )}
            {error.code === 'VERSI' && (
              <button type="button" className="secondary" onClick={muatUlang}>
                Muat data terbaru
              </button>
            )}
          </div>
        )}

        <div className="actions">
          {data.id && bolehTulis && (
            <button type="button" className="danger" onClick={hapus}>
              Hapus
            </button>
          )}
          {data.id && bolehTulis && data.status !== 'batal' && (
            <button type="button" className="secondary" disabled={menyimpan} onClick={() => ubahStatusCepat('batal')}>
              Batalkan jadwal
            </button>
          )}
          {data.id && (
            <a className="button secondary" href={linkWa(teksWa, kontak)} target="_blank" rel="noreferrer">
              WA
            </a>
          )}
          {data.id && ent.foto && (
            <button type="button" className="secondary" onClick={() => setNota(true)}>
              🧾 Nota
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="secondary" onClick={onTutup}>
            Tutup
          </button>
          {bolehTulis && (
            <button type="submit" disabled={menyimpan}>
              {menyimpan ? 'Menyimpan…' : 'Simpan'}
            </button>
          )}
        </div>
        {data.id && (
          <p className="muted kecil">
            Diubah {String(data.diubah).replace('T', ' ')} oleh {data.diubah_oleh} · versi {data.versi}
            {jenis === 'rental' && ` · ${(data.items ?? []).length} item`}
            {jenis === 'vl' && data.orkes_id && ' · terhubung ke jadwal orkes'}
          </p>
        )}
      </form>
      {nota && <NotaView jenis={jenis} row={data} onTutup={() => setNota(false)} />}
    </Modal>
  )
}
