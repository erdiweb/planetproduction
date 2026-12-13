import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY

// Kalau alamat dan kunci Supabase diisi (lihat SETUP-ONLINE.md), aplikasi
// memakai database online dan wajib login. Kalau tidak, aplikasi berjalan
// dalam mode lokal: data hanya tersimpan di browser ini.
export const supabase = url && key ? createClient(url, key) : null
export const online = Boolean(supabase)

export const BUCKET_NOTA = 'nota'
