import { useCallback, useEffect, useMemo, useState } from 'react'
import GantiPassword from './components/GantiPassword'
import Login from './components/Login'
import { api, getToken, modeUji, onSesiHabis, setToken } from './lib/api'
import { MENU, ROLE_LABEL } from './lib/constants'
import { AppCtx, bisa } from './lib/konteks'
import Alat from './pages/Alat'
import Artis from './pages/Artis'
import JadwalList from './pages/JadwalList'
import Kalender from './pages/Kalender'
import Log from './pages/Log'
import Nota from './pages/Nota'
import Pengaturan from './pages/Pengaturan'
import Ringkasan from './pages/Ringkasan'
import Teknis from './pages/Teknis'

const HALAMAN = {
  ringkasan: () => <Ringkasan />,
  kalender: () => <Kalender />,
  orkes: () => <JadwalList key="orkes" jenis="orkes" />,
  teknis: () => <Teknis />,
  vl: () => <JadwalList key="vl" jenis="vl" />,
  nota: () => <Nota />,
  talent: () => <JadwalList key="talent" jenis="talent" />,
  artis: () => <Artis />,
  rental: () => <JadwalList key="rental" jenis="rental" />,
  alat: () => <Alat />,
  log: () => <Log />,
  pengaturan: () => <Pengaturan />,
}

const halamanDariHash = () => location.hash.replace(/^#\/?/, '') || 'ringkasan'

export default function App() {
  // undefined = memeriksa sesi, null = belum masuk
  const [meta, setMeta] = useState(getToken() ? undefined : null)
  const [pesanLogin, setPesanLogin] = useState('')
  const [halaman, setHalaman] = useState(halamanDariHash)
  const [gantiPw, setGantiPw] = useState(false)
  const [menuBuka, setMenuBuka] = useState(false)

  const muatMeta = useCallback(() => {
    if (!getToken()) return
    api('meta.bootstrap')
      .then(setMeta)
      .catch((e) => {
        if (e.code === 'GANTI_PASSWORD') return setMeta({ wajibGanti: true })
        if (e.code !== 'SESI') setPesanLogin(e.message)
        setMeta(null)
      })
  }, [])

  useEffect(() => {
    muatMeta()
    const off = onSesiHabis((pesan) => {
      setPesanLogin(pesan)
      setMeta(null)
    })
    const onHash = () => {
      setHalaman(halamanDariHash())
      setMenuBuka(false)
    }
    window.addEventListener('hashchange', onHash)
    return () => {
      off()
      window.removeEventListener('hashchange', onHash)
    }
  }, [muatMeta])

  const ctx = useMemo(() => (meta && !meta.wajibGanti ? { ...meta, muatUlangMeta: muatMeta } : null), [meta, muatMeta])

  if (meta === undefined) return <p className="memuat">Memuat…</p>
  if (meta === null)
    return (
      <Login
        pesan={pesanLogin}
        onMasuk={() => {
          setPesanLogin('')
          setMeta(undefined)
          muatMeta()
        }}
      />
    )
  if (meta.wajibGanti || gantiPw)
    return (
      <GantiPassword
        wajib={meta.wajibGanti}
        onBatal={meta.wajibGanti ? null : () => setGantiPw(false)}
        onSelesai={() => {
          setGantiPw(false)
          setMeta(undefined)
          muatMeta()
        }}
      />
    )

  const menu = MENU.filter((m) => bisa(meta.hak, m.hak, false))
  const aktif = menu.some((m) => m.id === halaman) ? halaman : 'ringkasan'

  const keluar = async () => {
    try {
      await api('logout')
    } catch {
      // tetap keluar di browser ini
    }
    setToken(null)
    setMeta(null)
  }

  return (
    <AppCtx.Provider value={ctx}>
      <div className="shell">
        <header className="topbar">
          <button type="button" className="icon menu-btn" aria-label="Menu" onClick={() => setMenuBuka((x) => !x)}>
            ☰
          </button>
          <h1>Planet Production</h1>
          {modeUji && <span className="badge uji">mode uji lokal</span>}
          <span className="spacer" />
          <span className="user">
            {meta.user.nama} · {ROLE_LABEL[meta.user.role]}
          </span>
        </header>
        <nav className={`sidebar${menuBuka ? ' buka' : ''}`}>
          {menu.map((m) => (
            <a key={m.id} href={`#/${m.id}`} className={m.id === aktif ? 'aktif' : ''}>
              {m.label}
            </a>
          ))}
          <hr />
          <button type="button" className="link" onClick={() => setGantiPw(true)}>
            Ganti password
          </button>
          <button type="button" className="link" onClick={keluar}>
            Keluar
          </button>
        </nav>
        <main className="konten">{HALAMAN[aktif]()}</main>
      </div>
    </AppCtx.Provider>
  )
}
