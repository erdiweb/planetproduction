import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:offline` membuat satu file HTML yang bisa dibuka langsung
// (dobel-klik) tanpa Node.js dan tanpa internet. Mode lokal, tanpa login.
export default defineConfig(({ mode }) => ({
  plugins: mode === 'offline' ? [react(), viteSingleFile()] : [react()],
  ...(mode === 'offline' && {
    build: { outDir: 'dist-offline' },
    // Pastikan versi offline tidak pernah tersambung ke Supabase.
    define: {
      'import.meta.env.VITE_SUPABASE_URL': '""',
      'import.meta.env.VITE_SUPABASE_KEY': '""',
    },
  }),
}))
