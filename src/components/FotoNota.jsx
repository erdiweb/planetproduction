import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { siapkanFoto } from '../lib/foto'
import Modal from './Modal'

// Foto nota dimuat lewat API: minta token 5 menit, lalu ambil isi foto dengan token itu.
async function muatFoto(jenis, rowId, foto, varian, tokenLama) {
  const ambil = (token) => api('foto', { token, varian })
  if (tokenLama) {
    try {
      return { ...(await ambil(tokenLama)), token: tokenLama }
    } catch {
      // token habis; minta baru
    }
  }
  const { token } = await api('foto.token', { entitas: jenis, id: rowId, foto_id: foto.id })
  return { ...(await ambil(token)), token }
}

const keUrl = (r) => `data:${r.mime};base64,${r.base64}`

function Thumb({ jenis, rowId, foto, bolehHapus, onHapus }) {
  const [url, setUrl] = useState(null)
  const [token, setToken] = useState(null)
  const [besar, setBesar] = useState(null)
  const [gagal, setGagal] = useState('')

  useEffect(() => {
    let batal = false
    muatFoto(jenis, rowId, foto, 'thumb')
      .then((r) => {
        if (batal) return
        setUrl(keUrl(r))
        setToken(r.token)
      })
      .catch((e) => !batal && setGagal(e.message))
    return () => {
      batal = true
    }
  }, [jenis, rowId, foto])

  const buka = async () => {
    try {
      const r = await muatFoto(jenis, rowId, foto, 'full', token)
      setToken(r.token)
      setBesar(keUrl(r))
    } catch (e) {
      setGagal(e.message)
    }
  }

  return (
    <div className="foto">
      {url ? <img src={url} alt="Foto nota" onClick={buka} /> : <span className="foto-muat">{gagal || 'Memuat…'}</span>}
      {bolehHapus && (
        <button type="button" className="foto-hapus" aria-label="Hapus foto" onClick={() => onHapus(foto)}>
          ×
        </button>
      )}
      {besar && (
        <Modal title="Foto nota" onClose={() => setBesar(null)} wide>
          <img className="foto-besar" src={besar} alt="Foto nota" />
        </Modal>
      )}
    </div>
  )
}

export default function FotoNota({ jenis, row, bolehTulis, onBerubah }) {
  const [proses, setProses] = useState(false)
  const [error, setError] = useState('')
  const fotos = row.foto ?? []

  const tambah = async (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    setError('')
    setProses(true)
    try {
      let versi = row.versi
      let list = fotos
      for (const f of files) {
        const siap = await siapkanFoto(f)
        const r = await api('foto.upload', { entitas: jenis, id: row.id, ...siap })
        list = [...list, r.foto]
        versi = r.versi
      }
      onBerubah({ foto: list, versi })
    } catch (err) {
      setError(err.message)
    }
    setProses(false)
  }

  const hapus = async (foto) => {
    if (!window.confirm('Hapus foto nota ini? Berkasnya dipindah ke folder Arsip Nota.')) return
    try {
      const r = await api('foto.delete', { entitas: jenis, id: row.id, foto_id: foto.id })
      onBerubah({ foto: fotos.filter((f) => f.id !== foto.id), versi: r.versi })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="fotos">
        {fotos.map((f) => (
          <Thumb key={f.id} jenis={jenis} rowId={row.id} foto={f} bolehHapus={bolehTulis} onHapus={hapus} />
        ))}
        {fotos.length === 0 && <p className="muted">Belum ada foto nota.</p>}
      </div>
      {bolehTulis && fotos.length < 5 && (
        <label className="button secondary">
          {proses ? 'Mengunggah…' : '📷 Tambah foto nota'}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={proses} onChange={tambah} />
        </label>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  )
}
