import { KATEGORI_BY_ID } from '../lib/constants'
import { todayISO } from '../lib/dates'
import { totalItems } from '../lib/entitas'
import { formatRentang, formatRupiah, formatTanggal } from '../lib/format'
import Modal from './Modal'

const LAYANAN = { lighting: 'Lighting', videotron: 'Videotron', keduanya: 'Lighting + Videotron' }

// Nota otomatis untuk Sewa (item) dan VL (satu baris layanan).
export default function NotaView({ jenis, row, onTutup }) {
  const items =
    jenis === 'rental'
      ? (row.items ?? []).filter((it) => it.keterangan || Number(it.harga))
      : [{ kategori: row.layanan === 'videotron' ? 'videotron' : 'lighting', keterangan: `${LAYANAN[row.layanan] ?? ''} – ${row.acara}`, jumlah: 1, harga: row.harga }]
  const total = totalItems(items)
  const kepada = jenis === 'rental' ? row.penyewa : row.klien || row.acara
  const telepon = jenis === 'rental' ? row.telepon : row.kontak

  return (
    <Modal title="Nota" onClose={onTutup} wide>
      <div className="nota-print">
        <div className="nota">
          <header className="nota-head">
            <div>
              <h1>Planet Production</h1>
            </div>
            <div className="nota-meta">
              <h2>NOTA</h2>
              <p>No. {row.nomor || '(simpan dulu)'}</p>
              <p>Tanggal: {formatTanggal(todayISO())}</p>
            </div>
          </header>

          <table className="nota-info">
            <tbody>
              <tr>
                <th>Kepada</th>
                <td>{kepada}</td>
              </tr>
              {telepon && (
                <tr>
                  <th>Telepon</th>
                  <td>{telepon}</td>
                </tr>
              )}
              {row.lokasi && (
                <tr>
                  <th>Lokasi</th>
                  <td>{row.lokasi}</td>
                </tr>
              )}
              <tr>
                <th>Tanggal</th>
                <td>{formatRentang(row.tanggal_mulai, row.tanggal_selesai)}</td>
              </tr>
            </tbody>
          </table>

          <table className="nota-items">
            <thead>
              <tr>
                <th>No</th>
                <th>Kategori</th>
                <th>Keterangan</th>
                <th className="r">Jumlah</th>
                <th className="r">Harga</th>
                <th className="r">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{KATEGORI_BY_ID[it.kategori]?.label}</td>
                  <td>{it.keterangan}</td>
                  <td className="r">{it.jumlah}</td>
                  <td className="r">{formatRupiah(it.harga)}</td>
                  <td className="r">{formatRupiah((Number(it.jumlah) || 0) * (Number(it.harga) || 0))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} className="r">
                  <strong>Total</strong>
                </td>
                <td className="r">
                  <strong>{formatRupiah(total)}</strong>
                </td>
              </tr>
            </tfoot>
          </table>

          {row.catatan && <p className="nota-catatan">Catatan: {row.catatan}</p>}

          <div className="nota-ttd">
            <div>
              <p>Penerima</p>
              <span />
              <p>{kepada}</p>
            </div>
            <div>
              <p>Hormat kami,</p>
              <span />
              <p>Planet Production</p>
            </div>
          </div>
        </div>
      </div>
      <div className="actions no-print">
        <span className="spacer" />
        <button type="button" className="secondary" onClick={onTutup}>
          Tutup
        </button>
        <button type="button" onClick={() => window.print()}>
          Cetak / Simpan PDF
        </button>
      </div>
    </Modal>
  )
}
