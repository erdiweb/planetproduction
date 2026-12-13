import { useEffect, useState } from 'react'
import Calendar from './components/Calendar'
import DaftarHari from './components/DaftarHari'
import JadwalForm from './components/JadwalForm'
import { KATEGORI, NAMA_BULAN } from './lib/constants'
import { todayISO } from './lib/dates'
import { deleteJadwal, listJadwal, saveJadwal } from './lib/storage'

function bulanIni() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

export default function App() {
  const [bulan, setBulan] = useState(bulanIni)
  const [jadwal, setJadwal] = useState([])
  const [form, setForm] = useState(null) // data awal form, atau null
  const [hariDipilih, setHariDipilih] = useState(null)

  const muat = () => listJadwal().then(setJadwal)
  useEffect(() => {
    muat()
  }, [])

  const geser = (delta) =>
    setBulan(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const hariIni = () => setBulan(bulanIni())

  const bukaBaru = (iso) => {
    setHariDipilih(null)
    setForm({ mulai: iso, selesai: iso })
  }

  const bukaEdit = (j) => {
    setHariDipilih(null)
    setForm(j)
  }

  const simpan = async (data) => {
    await saveJadwal(data)
    setForm(null)
    muat()
  }

  const hapus = async (id) => {
    await deleteJadwal(id)
    setForm(null)
    muat()
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>Planet Production</h1>
        <button type="button" onClick={() => bukaBaru(todayISO())}>
          + Jadwal baru
        </button>
      </header>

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
        <button type="button" className="secondary" onClick={hariIni}>
          Hari ini
        </button>
      </div>

      <div className="legend">
        {KATEGORI.map((k) => (
          <span key={k.id}>
            <i style={{ background: k.warna }} />
            {k.label}
          </span>
        ))}
      </div>

      <Calendar
        year={bulan.year}
        month={bulan.month}
        jadwal={jadwal}
        onDayClick={bukaBaru}
        onJadwalClick={bukaEdit}
        onMoreClick={setHariDipilih}
      />

      {hariDipilih && (
        <DaftarHari
          iso={hariDipilih}
          jadwal={jadwal}
          onPilih={bukaEdit}
          onTambah={bukaBaru}
          onTutup={() => setHariDipilih(null)}
        />
      )}

      {form && <JadwalForm awal={form} onSimpan={simpan} onHapus={hapus} onTutup={() => setForm(null)} />}
    </div>
  )
}
