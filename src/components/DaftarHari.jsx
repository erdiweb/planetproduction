import { KATEGORI_BY_ID } from '../lib/constants'
import { formatRentang, formatTanggal } from '../lib/dates'
import { aktifPada, formatRupiah, kategoriDipakai, totalHarga } from '../lib/jadwal'
import Modal from './Modal'

export default function DaftarHari({ iso, jadwal, onPilih, onTambah, onTutup }) {
  const list = jadwal.filter((j) => aktifPada(j, iso))
  return (
    <Modal title={formatTanggal(iso)} onClose={onTutup}>
      <ul className="daftar">
        {list.map((j) => (
          <li key={j.id}>
            <button type="button" onClick={() => onPilih(j)}>
              <strong>{j.penyewa}</strong>
              <span>{formatRentang(j.mulai, j.selesai)}</span>
              <span className="tags">
                {kategoriDipakai(j).map((k) => (
                  <em key={k} style={{ background: KATEGORI_BY_ID[k]?.warna }}>
                    {KATEGORI_BY_ID[k]?.label}
                  </em>
                ))}
              </span>
              <span>{formatRupiah(totalHarga(j))}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="actions">
        <span className="spacer" />
        <button type="button" onClick={() => onTambah(iso)}>
          + Tambah jadwal
        </button>
      </div>
    </Modal>
  )
}
