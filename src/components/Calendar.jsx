import { NAMA_HARI } from '../lib/constants'
import { monthGrid, todayISO } from '../lib/dates'

const MAKS_TAMPIL = 3

// items: [{ key, mulai, selesai, judul, warna, batal }]
export default function Calendar({ year, month, items, onDayClick, onItemClick, onMoreClick }) {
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
        const list = items
          .filter((j) => j.mulai <= d.iso && d.iso <= j.selesai)
          .sort((a, b) => a.mulai.localeCompare(b.mulai) || a.judul.localeCompare(b.judul))
        const sisa = list.length - MAKS_TAMPIL
        const cls = ['day', d.inMonth ? '' : 'luar', d.iso === today ? 'hari-ini' : ''].filter(Boolean).join(' ')
        return (
          <div
            key={d.iso}
            className={cls}
            role="button"
            tabIndex={0}
            aria-label={`Lihat ${d.iso}`}
            onClick={() => onDayClick(d.iso)}
            onKeyDown={(e) => e.key === 'Enter' && onDayClick(d.iso)}
          >
            <span className="day-num">{d.day}</span>
            <div className="day-items">
              {list.slice(0, MAKS_TAMPIL).map((j) => (
                <button
                  key={j.key}
                  type="button"
                  className={`chip${j.rencana ? ' rencana' : ''}`}
                  style={{ borderLeftColor: j.warna }}
                  title={j.judul}
                  onClick={(e) => {
                    e.stopPropagation()
                    onItemClick(j)
                  }}
                >
                  <span className="chip-dots">
                    <i style={{ background: j.warna }} />
                  </span>
                  <span className="chip-text">{j.judul}</span>
                </button>
              ))}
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
