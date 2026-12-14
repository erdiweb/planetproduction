import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { JENIS } from '../lib/constants'
import { formatRentang, formatTanggalPendek, linkPeta } from '../lib/format'

function Baris({ x }) {
  return (
    <li className="ringkas">
      <i style={{ background: JENIS[x.jenis].warna }} />
      <span>
        <strong>{x.judul}</strong> <span className="muted">· {x.waktu} · {x.nomor}</span>
        {x.status === 'rencana' && <em className="badge rencana">rencana</em>}
        {x.lokasi && (
          <>
            {' '}
            <a href={linkPeta(x.lokasi)} target="_blank" rel="noreferrer" className="muted">
              📍 {x.lokasi.startsWith('http') ? 'peta' : x.lokasi}
            </a>
          </>
        )}
      </span>
    </li>
  )
}

export default function Ringkasan() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('meta.ringkasan').then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <p className="error banner">{error}</p>
  if (!data) return <p className="muted">Memuat…</p>

  return (
    <section className="ringkasan">
      <h2>7 hari ke depan</h2>
      {data.hari.map((h) => (
        <div key={h.tanggal} className="ringkas-hari">
          <h3>{formatTanggalPendek(h.tanggal)}</h3>
          {h.item.length === 0 ? (
            <p className="muted kecil">Kosong</p>
          ) : (
            <ul>
              {h.item.map((x) => (
                <Baris key={x.jenis + x.id} x={x} />
              ))}
            </ul>
          )}
        </div>
      ))}

      {data.timpa.length > 0 && (
        <>
          <h2>Bentrok yang ditimpa admin</h2>
          <ul>
            {data.timpa.map((x) => (
              <li key={x.jenis + x.id} className="ringkas">
                <i style={{ background: JENIS[x.jenis].warna }} />
                <span>
                  <strong>{x.judul}</strong> · {formatRentang(x.tanggal_mulai, x.tanggal_selesai)} · {x.nomor}
                  <br />
                  <span className="muted">Alasan: {x.alasan}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Jadwal batal (mendatang)</h2>
      {data.batal.length === 0 ? (
        <p className="muted kecil">Tidak ada.</p>
      ) : (
        <ul>
          {data.batal.map((x) => (
            <li key={x.jenis + x.id} className="ringkas batal">
              <i style={{ background: JENIS[x.jenis].warna }} />
              <span>
                {x.judul} · {formatRentang(x.tanggal_mulai, x.tanggal_selesai)} · {x.nomor}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
