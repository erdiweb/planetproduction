import { JENIS } from '../lib/constants'
import { formatRentang, formatTanggal } from '../lib/format'
import Modal from './Modal'

export default function DaftarHari({ iso, items, bolehTambah, onPilih, onTambah, onTutup }) {
  const list = items.filter((j) => j.mulai <= iso && iso <= j.selesai)
  return (
    <Modal title={formatTanggal(iso)} onClose={onTutup}>
      {list.length === 0 && <p className="muted">Belum ada jadwal di tanggal ini.</p>}
      <ul className="daftar">
        {list.map((j) => (
          <li key={j.key}>
            <button type="button" onClick={() => onPilih(j)}>
              <strong>{j.judul}</strong>
              <span>
                {j.row.nomor} · {formatRentang(j.mulai, j.selesai)} · {j.row.waktu}
              </span>
              <span className="tags">
                <em style={{ background: JENIS[j.jenis].warna }}>{JENIS[j.jenis].label}</em>
                {j.rencana && <em style={{ background: '#7a8494' }}>Rencana</em>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {bolehTambah.length > 0 && (
        <div className="actions">
          <span className="spacer" />
          {bolehTambah.map((jenis) => (
            <button key={jenis} type="button" className="secondary" onClick={() => onTambah(jenis, iso)}>
              + {JENIS[jenis].label}
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}
