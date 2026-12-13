import { KATEGORI_BY_ID } from '../lib/constants'
import { formatRentang, formatTanggal, todayISO } from '../lib/dates'
import { formatRupiah, totalHarga } from '../lib/jadwal'
import Modal from './Modal'

export default function NotaView({ jadwal, onTutup }) {
  const items = (jadwal.items ?? []).filter((it) => it.keterangan || Number(it.harga))
  return (
    <Modal title="Nota" onClose={onTutup} wide>
      <div className="nota-print">
        <div className="nota">
          <header className="nota-head">
            <div>
              <h1>Planet Production</h1>
              <p>Sewa lighting, sound, videotron, rigging &amp; shooting</p>
            </div>
            <div className="nota-meta">
              <h2>NOTA</h2>
              <p>No. {jadwal.nomorNota ?? '(simpan jadwal dulu)'}</p>
              <p>Tanggal: {formatTanggal(todayISO())}</p>
            </div>
          </header>

          <table className="nota-info">
            <tbody>
              <tr>
                <th>Kepada</th>
                <td>{jadwal.penyewa}</td>
              </tr>
              {jadwal.telepon && (
                <tr>
                  <th>Telepon</th>
                  <td>{jadwal.telepon}</td>
                </tr>
              )}
              {jadwal.lokasi && (
                <tr>
                  <th>Lokasi</th>
                  <td>{jadwal.lokasi}</td>
                </tr>
              )}
              <tr>
                <th>Tanggal sewa</th>
                <td>{formatRentang(jadwal.mulai, jadwal.selesai)}</td>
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
                  <td className="r">{formatRupiah(Number(it.harga) || 0)}</td>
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
                  <strong>{formatRupiah(totalHarga(jadwal))}</strong>
                </td>
              </tr>
            </tfoot>
          </table>

          {jadwal.catatan && <p className="nota-catatan">Catatan: {jadwal.catatan}</p>}

          <div className="nota-ttd">
            <div>
              <p>Penyewa</p>
              <span />
              <p>{jadwal.penyewa}</p>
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
