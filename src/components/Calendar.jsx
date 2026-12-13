import { KATEGORI_BY_ID, NAMA_HARI } from '../lib/constants'
import { monthGrid, todayISO } from '../lib/dates'
import { aktifPada, kategoriDipakai } from '../lib/jadwal'

const MAKS_TAMPIL = 3

export default function Calendar({ year, month, jadwal, onDayClick, onJadwalClick, onMoreClick }) {
  const hari = monthGrid(year, month)
  const today = todayISO()

  return (
    <div className="calendar">
      {NAMA_HARI.map((h, i) => (
        <div key={h} className={`calendar-head${i === 6 ? ' minggu' : ''}`}>
          {h}
        </div>
      ))}
      {hari.map((d) => {
        const list = jadwal
          .filter((j) => aktifPada(j, d.iso))
          .sort((a, b) => a.mulai.localeCompare(b.mulai) || a.penyewa.localeCompare(b.penyewa))
        const sisa = list.length - MAKS_TAMPIL
        const cls = ['day', d.inMonth ? '' : 'luar', d.iso === today ? 'hari-ini' : '']
          .filter(Boolean)
          .join(' ')
        return (
          <div
            key={d.iso}
            className={cls}
            role="button"
            tabIndex={0}
            aria-label={`Tambah jadwal ${d.iso}`}
            onClick={() => onDayClick(d.iso)}
            onKeyDown={(e) => e.key === 'Enter' && onDayClick(d.iso)}
          >
            <span className="day-num">{d.day}</span>
            <div className="day-items">
              {list.slice(0, MAKS_TAMPIL).map((j) => {
                const kat = kategoriDipakai(j)
                return (
                  <button
                    key={j.id}
                    type="button"
                    className="chip"
                    style={{ borderLeftColor: KATEGORI_BY_ID[kat[0]]?.warna ?? '#888' }}
                    title={j.penyewa}
                    onClick={(e) => {
                      e.stopPropagation()
                      onJadwalClick(j)
                    }}
                  >
                    <span className="chip-dots">
                      {kat.map((k) => (
                        <i key={k} style={{ background: KATEGORI_BY_ID[k]?.warna }} />
                      ))}
                    </span>
                    <span className="chip-text">{j.penyewa}</span>
                  </button>
                )
              })}
              {sisa > 0 && (
                <button
                  type="button"
                  className="more"
                  onClick={(e) => {
                    e.stopPropagation()
                    onMoreClick(d.iso)
                  }}
                >
                  +{sisa} lagi
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
