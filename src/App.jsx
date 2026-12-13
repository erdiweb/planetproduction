import { useEffect, useState } from 'react'
import Calendar from './components/Calendar'
import DaftarHari from './components/DaftarHari'
import JadwalForm from './components/JadwalForm'
import Login from './components/Login'
import { KATEGORI, NAMA_BULAN } from './lib/constants'
import { todayISO } from './lib/dates'
import { deleteJadwal, listJadwal, saveJadwal } from './lib/storage'
import { online, supabase } from './lib/supabase'

function bulanIni() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

export default function App() {
  // undefined = sedang dicek, null = belum login
  const [session, setSession] = useState(online ? undefined : null)

  useEffect(() => {
    if (!online) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!online) return <JadwalApp />
  if (session === undefined) return <p className="memuat">Memuat…</p>
  if (!session) return <Login />
  return <JadwalApp email={session.user.email} />
}

function JadwalApp({ email }) {
  const [bulan, setBulan] = useState(bulanIni)
  const [jadwal, setJadwal] = useState([])
  const [form, setForm] = useState(null) // data awal form, atau null
  const [hariDipilih, setHariDipilih] = useState(null)

  const [gagalMuat, setGagalMuat] = useState('')

  const muat = () =>
    listJadwal()
      .then((list) => {
        setJadwal(list)
        setGagalMuat('')
      })
      .catch((err) => setGagalMuat(err.message))

  useEffect(() => {
    muat()
    // Ambil data terbaru saat aplikasi dibuka lagi, supaya perubahan dari tim ikut tampil.
    const onFocus = () => document.visibilityState === 'visible' && muat()
    document.addEventListener('visibilitychange', onFocus)
    window.addEventListener('focus', onFocus)
    return () => {
      document.removeEventListener('visibilitychange', onFocus)
      window.removeEventListener('focus', onFocus)
    }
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
        <div className="topbar-right">
          {online ? (
            <>
              <span className="user">{email}</span>
              <button type="button" className="secondary" onClick={() => supabase.auth.signOut()}>
                Keluar
              </button>
            </>
          ) : (
            <span className="user" title="Data hanya tersimpan di browser ini">
              Mode lokal
            </span>
          )}
          <button type="button" onClick={() => bukaBaru(todayISO())}>
            + Jadwal baru
          </button>
        </div>
      </header>

      {gagalMuat && (
        <p className="error banner">
          Gagal memuat jadwal: {gagalMuat}{' '}
          <button type="button" className="secondary" onClick={muat}>
            Coba lagi
          </button>
        </p>
      )}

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
