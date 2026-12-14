import { useCallback, useEffect, useState } from 'react'
import Calendar from '../components/Calendar'
import DaftarHari from '../components/DaftarHari'
import JadwalForm from '../components/JadwalForm'
import { api } from '../lib/api'
import { JENIS, NAMA_BULAN } from '../lib/constants'
import { monthGrid } from '../lib/dates'
import { barisKosong, ENTITAS, judulRow } from '../lib/entitas'
import { bisa, useApp } from '../lib/konteks'

const bulanIni = () => {
  const n = new Date()
  return { year: n.getFullYear(), month: n.getMonth() }
}

export default function Kalender() {
  const { hak, muatUlangMeta } = useApp()
  const [bulan, setBulan] = useState(bulanIni)
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [hari, setHari] = useState(null)
  const [form, setForm] = useState(null)
  const jenisTerlihat = Object.keys(JENIS).filter((j) => bisa(hak, ENTITAS[j].menu, false))
  const bolehTambah = jenisTerlihat.filter((j) => bisa(hak, ENTITAS[j].menu, true))
  const kunciJenis = jenisTerlihat.join(',')

  const muat = useCallback(() => {
    const grid = monthGrid(bulan.year, bulan.month)
    const dari = grid[0].iso
    const sampai = grid[grid.length - 1].iso
    Promise.all(
      kunciJenis.split(',').filter(Boolean).map((j) =>
        api(`${j}.list`, { dari, sampai }).then((rows) =>
          rows.map((r) => ({
            key: `${j}:${r.id}`,
            jenis: j,
            row: r,
            mulai: r.tanggal_mulai,
            selesai: r.tanggal_selesai,
            judul: judulRow(j, r),
            warna: JENIS[j].warna,
            rencana: r.status === 'rencana',
          })),
        ),
      ),
    )
      .then((x) => {
        setItems(x.flat())
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [bulan, kunciJenis])

  useEffect(muat, [muat])

  const geser = (d) =>
    setBulan(({ year, month }) => {
      const t = new Date(year, month + d, 1)
      return { year: t.getFullYear(), month: t.getMonth() }
    })

  return (
    <section>
      <div className="month-nav">
        <button type="button" className="secondary" aria-label="Bulan sebelumnya" onClick={() => geser(-1)}>
          ‹
        </button>
        <h2>
          {NAMA_BULAN[bulan.month]} {bulan.year}
        </h2>
        <button type="button" className="secondary" aria-label="Bulan berikutnya" onClick={() => geser(1)}>
          ›
        </button>
        <button type="button" className="secondary" onClick={() => setBulan(bulanIni())}>
          Hari ini
        </button>
      </div>
      <div className="legend">
        {jenisTerlihat.map((j) => (
          <span key={j}>
            <i style={{ background: JENIS[j].warna }} />
            {JENIS[j].label}
          </span>
        ))}
        <span className="muted">Garis putus = status rencana. Jadwal batal tidak tampil.</span>
      </div>
      {error && <p className="error banner">{error}</p>}
      <Calendar
        year={bulan.year}
        month={bulan.month}
        items={items}
        onDayClick={setHari}
        onMoreClick={setHari}
        onItemClick={(it) => setForm({ jenis: it.jenis, row: it.row })}
      />
      {hari && (
        <DaftarHari
          iso={hari}
          items={items}
          bolehTambah={bolehTambah}
          onTutup={() => setHari(null)}
          onPilih={(it) => {
            setHari(null)
            setForm({ jenis: it.jenis, row: it.row })
          }}
          onTambah={(jenis, iso) => {
            setHari(null)
            setForm({ jenis, row: barisKosong(jenis, iso) })
          }}
        />
      )}
      {form && (
        <JadwalForm
          jenis={form.jenis}
          awal={form.row}
          onTutup={() => setForm(null)}
          onBerubah={() => {
            muat()
            muatUlangMeta()
          }}
        />
      )}
    </section>
  )
}
